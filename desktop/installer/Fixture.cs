// Test payload. It never installs, registers or launches anything. Only the narrow,
 // unique temporary tree selected by the parent test process is a valid destination.
using System;
using System.IO;
class Sample {
    static int Main() {
        string root = Path.GetFullPath(AppDomain.CurrentDomain.BaseDirectory);
        string cmd = Environment.CommandLine;
        if (!root.StartsWith(Path.Combine(Path.GetTempPath(), "OpenTeamHQ-Setup-"), StringComparison.OrdinalIgnoreCase)) return 21;
        const string args = " /S /currentuser /D=";
        int index = cmd.IndexOf(args, StringComparison.Ordinal);
        if (index < 0) return 22;
        string dest = Path.GetFullPath(cmd.Substring(index+args.Length));
        if (!dest.StartsWith(Path.Combine(Path.GetTempPath(), "othq-ui-"), StringComparison.OrdinalIgnoreCase) ||
            Path.GetFileName(dest) != "OpenTeamHQ") return 23;
        Directory.CreateDirectory(dest);
        File.WriteAllText(Path.Combine(dest, "OpenTeamHQ.exe"), "Fixture");
        return 0;
    }
}
