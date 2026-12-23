using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Markup;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using Forms = System.Windows.Forms;
using SysPath = System.IO.Path;

internal partial class Wizard {
    static readonly Assembly Package = Assembly.GetExecutingAssembly();
    static readonly UTF8Encoding Utf8 = new UTF8Encoding(false);
    static readonly Regex Team = new Regex(@"\A[1-9][0-9]{0,4}\z", RegexOptions.CultureInvariant);
    static readonly Brush Wine = Paint("#722F37"), Dim = Paint("#595A64");
    static readonly JavaScriptSerializer Json = new JavaScriptSerializer { MaxJsonLength = 4000000 };
    static readonly Dictionary<string, Dictionary<string,string>> Words =
        Json.Deserialize<Dictionary<string,Dictionary<string,string>>>(Text("Words.json"));
    static readonly Dictionary<string,string> Teams = Json.Deserialize<Dictionary<string,string>>(Text("Directory.json"));
    const string LanguageFile = "ui-language-v1.txt";
    const string DecisionFile = "setup-choice-v1.txt";
    const string ReportsFile = "team-number-v1.json";
    readonly Window window;
    readonly string profile;
    string destination, language, openNotice = "";
    int page, result = 1;
    bool savedNo, invalidState, saveProblem, touched;
    Dictionary<string,string> reports = new Dictionary<string,string>();
    string Number { get { return Find<TextBox>("Number").Text.Trim(); } }
    bool Declined { get { return Find<RadioButton>("Private").IsChecked == true; } }
    bool AlreadyHandled { get { return savedNo || invalidState || reports.ContainsKey(Number); } }
    T Find<T>(string id) where T : FrameworkElement { return (T) window.FindName(id); }
    string Word(string id) { return Words[language][id]; }
    void Label(string id, string text) { Find<TextBlock>(id).Text = text; }
    void ActionText(string id, string text) { Find<Button>(id).Content = text; }
    void Show(string id,bool visible) { Find<FrameworkElement>(id).Visibility = visible ? Visibility.Visible : Visibility.Collapsed; }
    static SolidColorBrush Paint(string value) { return (SolidColorBrush)new BrushConverter().ConvertFromString(value); }
    static Stream Resource(string id) {
        var stream=Package.GetManifestResourceStream(id);
        if(stream==null) throw new FileNotFoundException(id);
        return stream;
    }
    static string Text(string id) {
        using (var reader=new StreamReader(Resource(id),Utf8,true)) return reader.ReadToEnd();
    }
    static BitmapImage Picture(string id) {
        using (var input=Resource(id)) {
            var image = new BitmapImage();
            image.BeginInit();
            image.CacheOption=BitmapCacheOption.OnLoad;
            image.StreamSource=input;
            image.EndInit();
            image.Freeze();
            return image;
        }
    }
    // Resource-only WPF. No web view, network request, registry key or installation
    // writes occur while reading notices, selecting a language or entering a team.
    Wizard(string userProfile, string installFolder, string preferred) {
        profile = userProfile;
        destination = installFolder;
        using (var source=Resource("Setup.xaml")) window=(Window)XamlReader.Load(source);
        window.FontFamily = new FontFamily(new Uri("pack://application:,,,/"),"./fonts/#IBM Plex Sans, Segoe UI");
        window.Icon = Picture("Logo.png");
        Find<Image>("Logo").Source = window.Icon;
        Find<Image>("Badge").Source = Picture("Badge.png");
        window.Width = Math.Min(window.Width, SystemParameters.WorkArea.Width - 16);
        window.Height = Math.Min(window.Height, SystemParameters.WorkArea.Height - 12);
        window.Closing += (o,e)=> { e.Cancel = page==3; };
        window.PreviewKeyDown += (o,e)=> {
            if (e.Key!=Key.Escape || page==3) return;
            e.Handled=true;
            if(openNotice!="") Notice("");
            else window.Close();
        };
        ReadPreferences();
        Find<RadioButton>("Private").IsChecked = savedNo || invalidState;
        Find<RadioButton>("Share").IsChecked = !savedNo && !invalidState;
        Find<Button>("English").Click += (o,e)=>Language("en");
        Find<Button>("Turkish").Click += (o,e)=>Language("tr");
        Find<Button>("Quit").Click += (o,e)=>window.Close();
        Find<Button>("OpenPrivacy").Click += (o,e)=>Notice("Privacy");
        Find<Button>("OpenTerms").Click += (o,e)=>Notice("Terms");
        Find<Button>("Next").Click += async (o,e)=>await Next();
        Find<Button>("Back").Click += (o,e)=>Back();
        Find<Button>("Browse").Click += (o,e)=>Browse();
        Find<TextBox>("Number").TextChanged += (o,e)=> {
            UpdateNumber();
        };
        Find<RadioButton>("Private").Click += (o,e)=>{ touched = true; UpdateNumber(); };
        Find<RadioButton>("Share").Click += (o,e)=>{ touched = true; UpdateNumber(); };
        Language(preferred=="tr" || preferred=="en" ? preferred : ExistingLanguage());
    }
    string ExistingLanguage() {
        try {
            string lang = ReadLocal(LanguageFile);
            if (lang=="tr" || lang=="en") return lang;
        } catch (IOException) {} catch (UnauthorizedAccessException) {}
        return CultureInfo.CurrentUICulture.TwoLetterISOLanguageName=="tr" ? "tr":"en";
    }
    string ReadLocal(string name) {
        string file = SysPath.Combine(profile,name);
        if (!File.Exists(file)) return "";
        if ((File.GetAttributes(file)&FileAttributes.ReparsePoint)!=0 || new FileInfo(file).Length>100000)
            throw new IOException();
        return File.ReadAllText(file,Utf8);
    }
    public class LocalReport {
        public bool? privateDefault {get;set;}
        public Dictionary<string,string> records {get;set;}
        public string last {get;set;}
    }
    void ReadPreferences() {
        try {
            // A second run of the installer may precede the first app launch.
            savedNo=ReadLocal(DecisionFile).StartsWith("private:",StringComparison.Ordinal);
            string raw=ReadLocal(ReportsFile);
            if(raw.Length==0) { invalidState=File.Exists(SysPath.Combine(profile,ReportsFile)); return; }
            var data=Json.Deserialize<LocalReport>(raw);
            if(data==null||data.records==null||!data.privateDefault.HasValue||data.last==null||
               (data.last!=""&&!Team.IsMatch(data.last))||
               data.records.Any(p=>!Team.IsMatch(p.Key)||!Words["en"].ContainsKey("Receipt_"+p.Value))) {
                invalidState=true;
                return;
            }
            savedNo=savedNo||data.privateDefault.Value;
            reports=data.records;
        } catch(Exception) { invalidState=true; }
    }
    void Language(string lang) {
        language=lang;
        window.Title=Word("Caption");
        window.Language=XmlLanguage.GetLanguage(lang=="tr"?"tr-TR":"en-US");
        foreach(string name in new[]{"DataPrivacy","PrivacyHint","Terms","TermsHint","Intro","Separate","NumberLabel",
          "Disclosure","ShareTitle","ShareDetail","NoTitle","NoDetail","Prior","InstallIntro","DestinationLabel","PublicLabel"}) Label(name,Word(name));
        foreach(string name in new[]{"Back","Quit","Browse"}) ActionText(name,Word(name));
        foreach(string name in new[]{"English","Turkish"}){
            var b=Find<Button>(name);
            bool active = (name=="Turkish") == (lang=="tr");
            b.Background=active?Paint("#F3E8E9"):Brushes.White;
            b.Foreground=active?Wine:Dim;
            AutomationProperties.SetItemStatus(b,active?(lang=="tr"?"Seçili":"Selected"):"");
        }
        Label("Version",Release.Version + "   ·   Windows x64");
        foreach(var pair in new[]{new[]{"OpenPrivacy","DataPrivacy"},new[]{"OpenTerms","Terms"},new[]{"Share","ShareTitle"},new[]{"Private","NoTitle"},new[]{"Number","NumberLabel"}})
            AutomationProperties.SetName(Find<FrameworkElement>(pair[0]),Word(pair[1]));
        Render();
    }
    void Steps() {
        var panel=Find<StackPanel>("Steps");
        panel.Children.Clear();
        for(int i=0;i<3;i++){
            bool done = i<page && (i!=2 || page==4);
            bool current = i==Math.Min(page,2) && page!=4;
            var text=new TextBlock {
                Text=Word("Step"+i), Foreground= current || done?Brushes.White:Paint("#F5DDD9"),
                FontWeight=current?FontWeights.SemiBold:FontWeights.Normal, FontSize=16, Margin=new Thickness(12,0,0,0)
            };
            var bullet = new Border {Width=30, Height=30, CornerRadius=new CornerRadius(15), BorderThickness=new Thickness(1),
                Background=current?Brushes.White:Brushes.Transparent,BorderBrush=current?Brushes.White:Paint("#E7B7B7")};
            if(done) bullet.Child=new System.Windows.Shapes.Path {Data=Geometry.Parse("M1,6 L5,10 L13,2"),
                Stroke=Brushes.White,StrokeThickness=1.8,HorizontalAlignment=HorizontalAlignment.Center,VerticalAlignment=VerticalAlignment.Center};
            else bullet.Child=new TextBlock {Text=(i+1).ToString(),FontSize=14,FontWeight=FontWeights.SemiBold,
                Foreground=current?Wine:Brushes.White,HorizontalAlignment=HorizontalAlignment.Center,VerticalAlignment=VerticalAlignment.Center};
            var row=new StackPanel {Orientation=Orientation.Horizontal};
            row.Children.Add(bullet);
            row.Children.Add(text);
            panel.Children.Add(row);
            if (i<2) panel.Children.Add(new Border {Width=1,Height=27,Background=Paint("#BA8087"),
                HorizontalAlignment=HorizontalAlignment.Left,Margin=new Thickness(15,5,0,5)});
        }
    }
    void Notice(string id) {
        string previous=openNotice;
        openNotice=id;
        Render();
        if(id!="") Find<ScrollViewer>("Doc").Focus();
        else if(previous!="") Find<Button>("Open"+previous).Focus();
    }
    void Document() {
        var panel = Find<StackPanel>("DocContent");
        panel.Children.Clear();
        var content = Text(openNotice+"."+language);
        if(openNotice=="Terms") content+="\n\n## MIT License\n"+Text("MIT").Replace("MIT License","");
        foreach(string raw in content.Replace("\r","").Split('\n').Skip(1)){
            string value=raw.Trim();
            if(value==""||value=="---") continue;
            bool head=value.StartsWith("##");
            value = Regex.Replace(value,@"\[(.+?)\]\([^)]+\)","$1").Replace("*","").Replace("\u0060","").TrimStart('#',' ');
            if (value.StartsWith("- ")) value="•  "+value.Substring(2);
            panel.Children.Add(new TextBlock { Text=value, FontSize=head?17:15,
                FontWeight=head?FontWeights.SemiBold:FontWeights.Normal, TextWrapping=TextWrapping.Wrap,
                LineHeight=22, Margin=new Thickness(0,head?10:0,0,10) });
        }
        var doc=Find<ScrollViewer>("Doc");
        doc.ScrollToTop();
        AutomationProperties.SetName(doc,Word(openNotice=="Privacy"?"DataPrivacy":"Terms"));
    }
    void Render() {
        bool reading=openNotice!="";
        Steps();
        Show("Privacy",!reading && page==0);
        Show("Team",!reading && page==1);
        Show("Confirm",!reading && page==2);
        Show("Finish",page>=3);
        Show("Doc",reading);
        Show("Back",!reading && page>0 && page<3);
        Show("Quit",!reading && page!=3 && !saveProblem);
        Show("Languages",page!=3);
        Show("Progress",page==3);
        Show("Badge",page==4);
        Label("Heading",reading?Word(openNotice=="Privacy"?"DataPrivacy":"Terms"):Word("Heading"+page));
        ActionText("Quit",page==4?Word("Later"):Word("Quit"));
        ActionText("Next",reading?Word("Return"):saveProblem?Word("Close"):Word("Next"+page));
        Find<Button>("Next").IsEnabled=page!=3;
        if(reading) Document();
        if(page==1) UpdateNumber();
        if(page==2) {
            Label("Destination",destination);
            Find<TextBlock>("Destination").ToolTip=destination;
            Label("PublicValue",invalidState?Word("Receipt_localError"):
              string.Format(reports.ContainsKey(Number) ? Word("Skip") : Declined?Word("Declined"):Number==""?Word("Blank"):Word("Publish"),Number));
        }
        if(page>=3) Label("Result", Word(page==3?"Copying":saveProblem?"SaveProblem":"Ready"));
    }
    void UpdateNumber() {
        if(page!=1) return;
        var valid=Number==""||Team.IsMatch(Number);
        string name;
        var matched=Teams.TryGetValue(Number,out name);
        Label("Match", Number==""?Word("Empty"):!valid?Word("Invalid"):matched?name:Word("Unknown"));
        Find<TextBlock>("Match").Foreground=valid?(matched?Wine:Dim):Paint("#A1343D");
        Find<Button>("Next").IsEnabled=valid;
        Show("Share",!AlreadyHandled);
        Show("Private",!AlreadyHandled);
        if(!touched || AlreadyHandled) {
            Find<RadioButton>("Share").IsChecked=!AlreadyHandled;
            Find<RadioButton>("Private").IsChecked=AlreadyHandled;
        }
        string status;
        if(invalidState) status="localError";
        else if(!reports.TryGetValue(Number,out status)) status="private";
        Label("Disclosure",AlreadyHandled?Word("Receipt_"+status):Word("Disclosure"));
        Show("Prior",AlreadyHandled);
    }
    void Back() {
        if(page<1 || page>2) return;
        page--;
        Label("Problem","");
        Render();
        if(page==1) Find<TextBox>("Number").Focus();
    }
    void Browse() {
        using (var picker=new Forms.FolderBrowserDialog()){
            picker.Description=Word("BrowseTitle");
            picker.ShowNewFolderButton=true;
            picker.SelectedPath=SysPath.GetDirectoryName(destination);
            if(picker.ShowDialog()!=Forms.DialogResult.OK) return;
            destination=SysPath.GetFileName(picker.SelectedPath)=="OpenTeamHQ"?
              picker.SelectedPath:SysPath.Combine(picker.SelectedPath,"OpenTeamHQ");
            Label("Problem","");
            Render();
        }
    }
    static bool IsSafePath(string dest) {
        try {
            if (!SysPath.IsPathRooted(dest) || dest.StartsWith(@"\\") || dest.Length>195 ||
                dest.IndexOfAny(SysPath.GetInvalidPathChars())>=0 ||
                !String.Equals(SysPath.GetFileName(dest),"OpenTeamHQ",StringComparison.OrdinalIgnoreCase)) return false;
            if(!Directory.Exists(dest)) return !File.Exists(dest);
            if ((File.GetAttributes(dest)&FileAttributes.ReparsePoint)!=0) return false;
            return !Directory.EnumerateFileSystemEntries(dest).Any() ||
              (File.Exists(SysPath.Combine(dest,"OpenTeamHQ.exe")) && File.Exists(SysPath.Combine(dest,"resources","app.asar")));
        } catch(Exception){ return false; }
    }
    static void CopyEmbedded(string output, IProgress<int> progress) {
        using (var source=Resource("Application.exe"))
        using (var target=new FileStream(output,FileMode.CreateNew,FileAccess.Write,FileShare.None))
        using (var hash=SHA256.Create()){
            long total=source.Length;
            var bytes=new byte[1024*512];
            int n;
            while((n=source.Read(bytes,0,bytes.Length))>0){
                target.Write(bytes,0,n);
                hash.TransformBlock(bytes,0,n,bytes,0);
                if(progress!=null)progress.Report((int)(100*source.Position/total));
            }
            hash.TransformFinalBlock(new byte[0],0,0);
            if(!String.Equals(BitConverter.ToString(hash.Hash).Replace("-",""),Release.Sha256,StringComparison.OrdinalIgnoreCase))
                throw new InvalidDataException();
        }
    }
    static int Install(string path, IProgress<int> progress){
        if(!IsSafePath(path))return 3;
        string tmp=SysPath.Combine(SysPath.GetTempPath(),"OpenTeamHQ-Setup-"+Guid.NewGuid().ToString("N"));
        string file=SysPath.Combine(tmp,"OpenTeamHQ-Payload.exe");
        Directory.CreateDirectory(tmp);
        try {
            CopyEmbedded(file,progress);
            // NSIS requires /D to be the last option, unquoted, even with spaces.
            var start=new ProcessStartInfo(file,"/S /currentuser /D="+path) {
                UseShellExecute=false, CreateNoWindow=true, WindowStyle=ProcessWindowStyle.Hidden, WorkingDirectory=tmp
            };
            using(var child=Process.Start(start)){
                child.WaitForExit();
                if(child.ExitCode!=0)return child.ExitCode;
            }
            return File.Exists(SysPath.Combine(path,"OpenTeamHQ.exe"))?0:4;
        } finally {
            try {File.Delete(file);Directory.Delete(tmp,false);} catch(IOException){} catch(UnauthorizedAccessException){}
        }
    }
    void Put(string name,string value) {
        string file=SysPath.Combine(profile,name);
        string pending=file+"."+Guid.NewGuid().ToString("N")+".tmp";
        using(var stream=new FileStream(pending,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
            var bytes=Utf8.GetBytes(value);
            stream.Write(bytes,0,bytes.Length);
            stream.Flush(true);
        }
        try{
            if(File.Exists(file)){
                if((File.GetAttributes(file)&FileAttributes.ReparsePoint)!=0) throw new IOException();
                File.Replace(pending,file,null);
            } else File.Move(pending,file);
        } finally {
            if(File.Exists(pending)) File.Delete(pending);
        }
    }
    string Decision() {
        string previous;
        if(invalidState || (reports.TryGetValue(Number,out previous) && previous!="private")) return "skip:";
        if(Declined) return "private:"+Number;
        return Number=="" || AlreadyHandled ? "skip:" : "list:"+Number;
    }
    void Save() {
        Directory.CreateDirectory(profile);
        if((File.GetAttributes(profile)&FileAttributes.ReparsePoint)!=0) throw new IOException();
        Put(LanguageFile,language);
        Put(DecisionFile,Decision());
    }
    async Task Next() {
        if(openNotice!=""){Notice("");return;}
        if(page==3)return;
        if(page==4){
            if(!saveProblem){
                try {
                    var program=SysPath.Combine(destination,"OpenTeamHQ.exe");
                    Process.Start(new ProcessStartInfo(program){UseShellExecute=false,WorkingDirectory=destination});
                } catch (Exception) {
                    Label("Result",Word("OpenProblem"));
                    ActionText("Next",Word("Close"));
                    saveProblem=true;
                    return;
                }
            }
            window.Close();
            return;
        }
        if(page==1 && Number!="" && !Team.IsMatch(Number))return;
        if(page<2) {
            page++;
            Render();
            if(page==1)Find<TextBox>("Number").Focus();
            else Find<Button>("Next").Focus();
            return;
        }
        if(!IsSafePath(destination)) {Label("Problem",Word("PathProblem"));return;}
        page=3;
        Render();
        var bar=Find<ProgressBar>("Progress");
        bar.IsIndeterminate=false;
        bar.Value=0;
        IProgress<int> progress=new Progress<int>(percent=>{
            if(page!=3)return;
            bar.Value=percent;
            if(percent==100){
                Label("Result",Word("Installing"));
                bar.IsIndeterminate=true;
            }
        });
        try{
            int code=await Task.Run(()=>Install(destination,progress));
            if(code!=0)throw new IOException();
        }catch(Exception){
            page=2;
            Render();
            Label("Problem",Word("Failed"));
            return;
        }
        try {Save();} catch(Exception) {saveProblem=true;}
        result=0;
        page=4;
        Render();
    }
    [STAThread]
    public static int Main(string[] args){
        try {
            var app=new Application();
            app.ShutdownMode=ShutdownMode.OnExplicitShutdown;
            System.Threading.SynchronizationContext.SetSynchronizationContext(
                new System.Windows.Threading.DispatcherSynchronizationContext(app.Dispatcher));
#if CHECK_SETUP
            return Check(args[0]);
#else
            string dest=SysPath.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Programs","OpenTeamHQ");
            if(args.Any(arg=>string.Equals(arg,"/S",StringComparison.OrdinalIgnoreCase))){
                var select=args.FirstOrDefault(arg=>arg.StartsWith("/D=",StringComparison.OrdinalIgnoreCase));
                if(select!=null)dest=SysPath.GetFullPath(select.Substring(3));
                return Install(dest,null);
            }
            var setup=new Wizard(SysPath.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData),"OpenTeamHQ"),dest,null);
            setup.window.ShowDialog();
            return setup.result;
#endif
        } catch(Exception e) {
#if CHECK_SETUP
            File.WriteAllText(SysPath.Combine(args[0],"wizard-error.txt"),e.ToString(),Utf8);
#else
            if(!args.Any(a=>String.Equals(a,"/S",StringComparison.OrdinalIgnoreCase)))
                MessageBox.Show("Setup could not start. Check the downloaded file and available disk space.\nKurulum başlatılamadı. İndirdiğiniz dosyayı ve boş disk alanını kontrol edin.","OpenTeamHQ",MessageBoxButton.OK,MessageBoxImage.Error);
#endif
            return 10;
        }
    }
}
