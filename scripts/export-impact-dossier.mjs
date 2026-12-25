#!/usr/bin/env node
/**
 * scripts/export-impact-dossier.mjs
 *
 * Compiles community/*.json into a judge-ready Electronic FIRST Impact Award
 * Documentation Form Markdown dossier with:
 * - Strict 4-Level Judge Evidence Credibility Separation (Evidence Level 0..3)
 * - Sequential Documentation IDs (ID-001..ID-NNN)
 * - Strict Official FIRST Definitions (see seasons/current.json)
 * - Strict Separation of Cash Sponsorships, Grants, and In-Kind Fair Market Value (FMV)
 * - Anti-Double-Counting Cumulative Season Resolution
 * - Anti-Credit-Stealing Catalytic Phrasing & a metric summary checked against the essay limit
 *
 * Usage:
 *   node scripts/export-impact-dossier.mjs [--out path/to/output.md] [--traffic path/to/traffic-summary.json]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const { impact: RULES } = JSON.parse(fs.readFileSync(path.join(ROOT, "seasons", "current.json"), "utf8"));

function readJsonSafe(filePath, fallback) {
  if (!filePath || !fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function fmtUsd(n) {
  return `$${Math.round(Number(n) || 0).toLocaleString("en-US")}`;
}

function resolveCumulativeMilestones(milestones) {
  const approved = (milestones || []).filter(m => m.status === "recorded");
  const pending = (milestones || []).filter(m => m.status !== "recorded");
  const byTeamSeason = new Map();
  const active = [];

  for (const m of approved) {
    if (m.team_number) {
      const key = `${m.season}:${m.team_number}`;
      if (!byTeamSeason.has(key)) byTeamSeason.set(key, []);
      byTeamSeason.get(key).push(m);
    } else {
      active.push(m);
    }
  }

  let supersededCount = 0;
  for (const rows of byTeamSeason.values()) {
    const cumulatives = rows.filter(r => r.is_season_cumulative);
    if (cumulatives.length > 0) {
      active.push(cumulatives[cumulatives.length - 1]);
      supersededCount += rows.length - 1;
    } else {
      active.push(...rows);
    }
  }

  return { active, pending, supersededCount };
}

function computeUserEstimate(teams) {
  const bounds = { "1-5": [1, 5], "6-15": [6, 15], "16-30": [16, 30], "30+": [30, 50] };
  let min = 0;
  let max = 0;
  for (const t of teams) {
    const [lo, hi] = bounds[t.user_count_bucket] || [5, 15];
    min += lo;
    max += hi;
  }
  return { min, max };
}

export function generateImpactDossier(options = {}) {
  const adopters = readJsonSafe(path.join(ROOT, "community/adopters.json"), { teams: [] });
  const winsData = readJsonSafe(path.join(ROOT, "community/impact-wins.json"), { milestones: [] });
  const workshopsData = readJsonSafe(path.join(ROOT, "community/workshops.json"), { workshops: [], direct_assistance_records: [] });
  const traffic = options.trafficPath ? readJsonSafe(options.trafficPath, null) : null;

  const allTeams = adopters.teams || [];
  const externalTeams = allTeams.filter(t => Number(t.team_number) !== 4191);
  const tbaVerifiedExternal = externalTeams.filter(t => t.tba_verified);
  const countries = Array.from(new Set(allTeams.map(t => t.country).filter(c => c && c !== "Unspecified"))).sort();
  const externalCountries = Array.from(new Set(externalTeams.map(t => t.country).filter(c => c && c !== "Unspecified"))).sort();
  const userEstExternal = computeUserEstimate(externalTeams);

  // Longitudinal multi-season retention
  const seasonsPresent = Array.from(
    new Set(externalTeams.flatMap(t => t.active_seasons || []))
  ).sort();
  const returningTeams = externalTeams.filter(t => (t.active_seasons || []).length >= 2);

  // Workshops & direct-help records (require documented session + explicit mutual confirmation)
  const workshops = workshopsData.workshops || [];
  const directAid = (workshopsData.direct_assistance_records || []).filter(r => r.direct_assistance_confirmed === true);
  const assistedTeamSet = new Set(directAid.map(r => Number(r.team_number)).filter(Boolean));

  // Outcomes with anti-double-counting
  const { active, pending, supersededCount } = resolveCumulativeMilestones(winsData.milestones);
  const verifiedWins = active.filter(m => m.visibility !== "anonymous_aggregate");
  const anonWins = active.filter(m => m.visibility === "anonymous_aggregate");

  const sumField = (rows, key) => rows.reduce((s, r) => s + (Number(r[key]) || 0), 0);
  const vCash = sumField(verifiedWins, "cash_sponsorships_usd");
  const vGrants = sumField(verifiedWins, "grants_usd");
  const vInKind = sumField(verifiedWins, "in_kind_fmv_usd");
  const vTotal = vCash + vGrants + vInKind;
  const vHours = sumField(verifiedWins, "estimated_hours_saved");
  const vWinTeams = new Set(verifiedWins.map(m => m.team_number).filter(Boolean)).size;

  const aCash = sumField(anonWins, "cash_sponsorships_usd");
  const aGrants = sumField(anonWins, "grants_usd");
  const aInKind = sumField(anonWins, "in_kind_fmv_usd");
  const aTotal = aCash + aGrants + aInKind;

  // Build sequential Documentation Form rows (ID-001..ID-NNN)
  let seq = 1;
  const nextId = () => `ID-${String(seq++).padStart(3, "0")}`;
  const docRows = [];

  docRows.push({
    id: nextId(),
    season: seasonsPresent.length ? seasonsPresent.join(", ") : "2026-2027",
    scope: `OpenTeamHQ Open-Source Repository (${allTeams.length} total / ${externalTeams.length} external teams)`,
    definition: "Provided Published Resources",
    summary: `MIT-licensed, local-first AI Team HQ & PR/Ops starter kit published on GitHub & Chief Delphi; ${externalTeams.length} external teams (${tbaVerifiedExternal.length} TBA-verified) across ${externalCountries.length} countries registered in ADOPTERS.md.`,
    proof: "ADOPTERS.md, community/adopters.json, PRIVACY.md"
  });

  for (const w of workshops) {
    docRows.push({
      id: nextId(),
      season: w.season || "2027",
      scope: `Virtual Workshop ${w.workshop_id}: ${w.title || "Onboarding Session"}`,
      definition: "Check: Hosted",
      summary: `Live 45-min YPP two-deep onboarding workshop (${w.mentors_present_count || 2} screened mentors); ${(w.attending_teams || []).length} teams attended.`,
      proof: `community/workshops.json (${w.workshop_id})`
    });
  }

  for (const r of directAid) {
    docRows.push({
      id: nextId(),
      season: r.season || "2027",
      scope: `FRC Team ${r.team_number} (${r.country || "Global"})`,
      definition: "Not a FIRST definition (direct help)",
      summary: `Direct two-way setup assistance (${r.workshop_id || r.record_id}) with explicit mutual confirmation from Team ${r.team_number}.`,
      proof: r.evidence_ref || `community/workshops.json (${r.record_id || r.workshop_id})`
    });
  }

  for (const m of verifiedWins) {
    const teamLabel = m.team_number ? `FRC Team ${m.team_number}` : `Verified Confidential (${m.team_hash_ref || "PRIV"})`;
    docRows.push({
      id: nextId(),
      season: m.season,
      scope: `${teamLabel} (${m.country})`,
      definition: m.first_definition_tag || "Provided Published Resources",
      summary: `Student-led fundraising assisted (${m.attribution_tier}): ${fmtUsd(m.cash_sponsorships_usd)} cash, ${fmtUsd(m.grants_usd)} grants, ${fmtUsd(m.in_kind_fmv_usd)} FMV in-kind (${m.original_currency} ${m.original_total}, FX ${m.fx_date}).`,
      proof: `${m.evidence_ref} (milestone ${m.milestone_id})`
    });
  }

  const lastDocId = docRows[docRows.length - 1]?.id || "ID-001";
  const execSummary = `IMC 4191 open-sourced OpenTeamHQ, a local-first, MIT-licensed workspace helping FRC teams manage sponsorships, grants, outreach, and club memory. Across ${Math.max(1, seasonsPresent.length)} season(s), ${externalTeams.length} external teams in ${externalCountries.length} countries registered adoption, and we directly helped ${assistedTeamSet.size} teams via YPP-supervised workshops. ${vWinTeams} verified teams reported our workflows assisted their students in securing ${fmtUsd(vCash)} cash, ${fmtUsd(vGrants)} grants, and ${fmtUsd(vInKind)} FMV in-kind materials (Docs ID-001 to ${lastDocId}).`;

  const today = new Date().toISOString().slice(0, 10);
  const md = [
    "# Electronic *FIRST*® Impact Award Evidence Dossier: OpenTeamHQ, by IMC 4191",
    "",
    `**Generated:** ${today}  `,
    `**Maintainer:** FRC Team 4191: IMC (İnanç Mechatronics Club, Gebze, Türkiye)  `,
    `**Data Integrity:** Zero student PII, strict Cash vs. Grants vs. In-Kind Fair Market Value (FMV) separation, anti-double-counting cumulative resolution (${supersededCount} superseded interim records excluded), and ${pending.length} outlier/pending record(s) excluded from headline totals.`,
    "",
    "> **Ethical Attribution Standard (Anti-Credit-Stealing):** Full credit for every sponsorship, grant, and in-kind donation reported below belongs 100% to the adopting teams' students and mentors. OpenTeamHQ served only as an open-source organizational and workflow assistant.",
    "",
    "---",
    "",
    "## 1. 4-Level Judge Evidence Summary",
    "",
    "### Evidence Level 0: Raw Reach / Distribution Interest *(Supporting Context Only, NEVER Headline Team Count)*",
    traffic
      ? [
          `- **Lifetime Archived Views:** ${Number(traffic.lifetime_views_total || 0).toLocaleString("en-US")} (sum of daily uniques: ${Number(traffic.lifetime_views_daily_uniques_sum || 0).toLocaleString("en-US")})`,
          `- **Lifetime Archived Clones:** ${Number(traffic.lifetime_clones_total || 0).toLocaleString("en-US")} (sum of daily uniques: ${Number(traffic.lifetime_clones_daily_uniques_sum || 0).toLocaleString("en-US")})`,
          `- **GitHub Stars / Forks / Release Downloads:** ${traffic.latest_stars || 0} stars | ${traffic.latest_forks || 0} forks | ${traffic.latest_release_downloads || 0} release downloads`
        ].join("\n")
      : "- *No archived `traffic-summary.json` passed (`--traffic path/to/traffic-summary.json` from `metrics-archive` branch). Raw GitHub views and clones stay separate from verified team counts.*",
    "",
    "### Evidence Level 1: Verified Adopting Teams (*Provided Published Resources* + Substantiated *Reached*)",
    `- **External Adopting Teams Registered:** **${externalTeams.length}** (${tbaVerifiedExternal.length} verified against public FRC/TBA/Statbotics team records; plus IMC 4191 as origin maintainer = ${allTeams.length} total)`,
    `- **Countries Represented (External / Total):** ${externalCountries.length} external (${externalCountries.join(", ") || "Launch Day"}) / ${countries.length} total (${countries.join(", ") || "Türkiye"})`,
    `- **Estimated External Active Students and Mentors:** ${userEstExternal.min} to ${userEstExternal.max} *(sum of self-reported team headcount buckets, zero individual PII)*`,
    `- **Multi-Season Retention (3-Year Sustainability Indicator):** ${returningTeams.length} external teams active across 2+ seasons`,
    "",
    "### Evidence Level 2: Teams Helped Directly (Not a *FIRST* Definition by Itself)",
    `- **YPP-Supervised Live Onboarding Workshops Hosted:** ${workshops.length}`,
    `- **Unique Teams Helped Directly (with Explicit Mutual Confirmation):** **${assistedTeamSet.size}**`,
    "- *Rule enforced:* Self-service GitHub downloads and issue submissions are never counted here; only teams with logged two-way assistance and explicit mutual confirmation appear here. Claim `Mentored` only for consistent communication that the other team agrees with.",
    "",
    "### Evidence Level 3: Verified Catalytic Outcomes (Mentor-Confirmed Ripple Impact)",
    "",
    "| Category | Verified Mentor-Confirmed Totals (USD) | Separate Anonymous Aggregate (USD, Unverified) |",
    "| :--- | :---: | :---: |",
    `| **Cash Sponsorships Assisted** | **${fmtUsd(vCash)}** | ${fmtUsd(aCash)} |`,
    `| **Competitive Grants Assisted** | **${fmtUsd(vGrants)}** | ${fmtUsd(aGrants)} |`,
    `| **In-Kind Materials & Services (Fair Market Value)** | **${fmtUsd(vInKind)}** | ${fmtUsd(aInKind)} |`,
    `| **Combined Total Assisted** | **${fmtUsd(vTotal)}** | ${fmtUsd(aTotal)} |`,
    "",
    `- **Verified Teams Reporting Wins:** ${vWinTeams} (${verifiedWins.length} active deduplicated milestones; ${anonWins.length} separate anonymous records)`,
    `- **Estimated PR / Admin Hours Saved:** ${vHours.toLocaleString("en-US")} hours`,
    `- **Outliers Held for Mentor Sanity-Check (Excluded Above):** ${pending.length}`,
    "",
    "---",
    "",
    "## 2. Electronic *FIRST* Impact Award Documentation Form Table (`ID-001` .. `" + lastDocId + "`)",
    "",
    "| Doc ID | Season | Team / Scope | Official *FIRST* Definition | Quantitative Summary & Attribution | Proof Reference |",
    "| :---: | :---: | :--- | :--- | :--- | :--- |",
    ...docRows.map(r => `| \`${r.id}\` | ${r.season} | ${r.scope} | **${r.definition}** | ${r.summary} | \`${r.proof}\` |`),
    "",
    "---",
    "",
    "## 3. Metric Summary for the Impact Essays",
    "",
    `> ${execSummary}`,
    "",
    `*(Character count: **${execSummary.length} / ${RULES.characterLimit}**${execSummary.length > RULES.characterLimit ? ", over the limit for one essay" : ", within the limit for one essay"}. Students write the essays; use this only as a fact list. Remember to include mandatory *FIRST* AI attribution if AI assisted in drafting or organizing submission text.)*`,
    "",
    "---",
    "",
    "## 4. Qualitative Team Quotes (Verified Public Submissions)",
    "",
    ...(verifiedWins.length > 0
      ? verifiedWins.map(m => `- **FRC Team ${m.team_number || "Verified Confidential"} (${m.country}, ${m.season}):** *"${m.how_hq_helped}"* (\`${m.milestone_id}\`)`)
      : ["- *No external verified impact win quotes recorded yet (Launch Day baseline).*"]),
    "",
    "---",
    "",
    "> *FIRST*®, *FIRST*® Robotics Competition, and *FRC*® are registered trademarks of For Inspiration and Recognition of Science and Technology (*FIRST*). OpenTeamHQ is an independent, student-created open-source project by IMC 4191 and is not affiliated with, endorsed by, or sponsored by *FIRST*."
  ].join("\n") + "\n";

  const outPath = options.outPath
    ? path.resolve(options.outPath)
    : path.join(ROOT, "community", "IMPACT_DOSSIER.md");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, md, "utf8");
  console.log(`[export-impact-dossier] Wrote ${docRows.length} Documentation IDs -> ${path.relative(ROOT, outPath)} (metric summary: ${execSummary.length} chars).`);
  return { outPath, docRows, execSummaryLength: execSummary.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  let outPath = null;
  let trafficPath = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--out" && args[i + 1]) outPath = args[++i];
    if (args[i] === "--traffic" && args[i + 1]) trafficPath = args[++i];
  }
  generateImpactDossier({ outPath, trafficPath });
}
