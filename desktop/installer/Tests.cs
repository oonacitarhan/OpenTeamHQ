using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using SysPath=System.IO.Path;

internal partial class Wizard {
    static void Expect(bool ok,string message) { if(!ok) throw new Exception(message); }
    static void Await(Task task) {
        if(!task.IsCompleted){
            var dispatcher=Dispatcher.CurrentDispatcher;
            var frame=new DispatcherFrame();
            task.ContinueWith(t=>dispatcher.InvokeAsync(()=>{frame.Continue=false;}));
            Dispatcher.PushFrame(frame);
        }
        task.GetAwaiter().GetResult();
    }
    static void Draw(Wizard w,string folder,string screen) {
        var root=w.Find<Grid>("CanvasRoot");
        root.UpdateLayout();
        root.Dispatcher.Invoke(DispatcherPriority.Render,new Action(()=>{}));
        var bmp=new RenderTargetBitmap(1065,688,120,120,PixelFormats.Pbgra32);
        bmp.Render(root);
        var encoder=new PngBitmapEncoder();
        encoder.Frames.Add(BitmapFrame.Create(bmp));
        using(var stream=File.Create(SysPath.Combine(folder,"wizard-"+screen+".png"))) encoder.Save(stream);
        foreach(var id in new[]{"Team","Privacy","Confirm","Finish"}){
            var panel=w.Find<StackPanel>(id);
            if(panel.Visibility==Visibility.Visible){
                var bottom=panel.TranslatePoint(new Point(0,panel.DesiredSize.Height),root).Y;
                Expect(bottom<474,screen+" overflows "+bottom);
            }
        }
    }
    void TestView() {
        window.WindowStartupLocation=WindowStartupLocation.Manual;
        window.Left=-20000;
        window.Top=-20000;
        window.ShowActivated=false;
        window.ShowInTaskbar=false;
        window.Show();
        window.UpdateLayout();
    }
    static int Check(string output) {
        string tmp=SysPath.Combine(SysPath.GetTempPath(),"othq-ui-"+Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(tmp);
        foreach(string lang in new[]{"tr","en"}){
            string outputFolder=SysPath.Combine(tmp,lang,"Yükleme Alanı","OpenTeamHQ");
            string profile=SysPath.Combine(tmp,lang,"Profile");
            var w=new Wizard(profile,outputFolder,lang);
            w.TestView();
            Expect(w.page==0 && w.Find<StackPanel>("Team").Visibility==Visibility.Collapsed,"Notices must come first");
            Draw(w,output,"privacy-"+lang);
            foreach(var id in new[]{"Privacy","Terms"}){
                w.Notice(id);
                Expect(w.Find<StackPanel>("DocContent").Children.Count>8,"Local document was not readable");
                Draw(w,output,id.ToLowerInvariant()+"-reader-"+lang);
                Await(w.Next());
                Expect(w.page==0 && w.openNotice=="","Reader return");
            }
            Await(w.Next());
            var box=w.Find<TextBox>("Number");
            Expect(w.page==1 && w.Declined && w.Decision()=="skip:","New team defaults, blank number");
            Draw(w,output,"blank-"+lang);
            foreach(var invalid in new[]{"0","0012","123456","4-1","12a3","١٢٣٤"}){
                box.Text=invalid;
                Await(w.Next());
                Expect(w.page==1 && !w.Find<Button>("Next").IsEnabled,"Invalid number accepted");
            }
            box.Text="4191";
            Expect(w.Find<TextBlock>("Match").Text=="IMC","FRC directory missing");
            Expect(w.Declined && w.Decision()=="private:4191","Default must be No");
            Draw(w,output,"team-"+lang);
            w.Find<RadioButton>("Share").IsChecked=true;
            w.touched=true;
            Expect(w.Decision()=="list:4191","Yes was not recorded");
            w.Find<RadioButton>("Private").IsChecked=true;
            w.Language(lang=="en"?"tr":"en");
            box.Text="12345";
            w.Language(lang);
            Expect(w.Decision()=="private:12345","Retain No through edits and language choice");
            Draw(w,output,"private-"+lang);
            Await(w.Next());
            w.Back();
            Expect(w.page==1&&w.Declined,"Back lost the selection");
            if(lang=="en")w.Find<RadioButton>("Share").IsChecked=true;
            Await(w.Next());
            Expect(w.page==2&&!Directory.Exists(profile),"Early write");
            Draw(w,output,"review-"+lang);
            Await(w.Next());
            Expect(w.page==4&&w.result==0&&!w.saveProblem,"Payload handoff failed "+w.Find<TextBlock>("Problem").Text);
            Draw(w,output,"done-"+lang);
            Expect(w.ReadLocal(DecisionFile)==(lang=="en"?"list:12345":"private:12345"),"Wrong decision in profile");
            Expect(w.ReadLocal(LanguageFile)==lang,"Interface language was not saved");
            w.window.Close();
            var reopened=new Wizard(profile,outputFolder,null);
            Await(reopened.Next());
            reopened.Find<TextBox>("Number").Text="12345";
            Expect(reopened.Decision()==(lang=="tr"?"private:12345":"list:12345"),"Pending refusal on reinstall");
            File.WriteAllText(SysPath.Combine(profile,ReportsFile),"{\"privateDefault\":true,\"last\":\"12345\",\"records\":{\"12345\":\"private\"}}");
            var second=new Wizard(profile,outputFolder,null);
            Await(second.Next());
            second.Find<TextBox>("Number").Text="12345";
            Expect(second.language==lang&&second.Declined&&second.Decision()=="private:12345","Prior No lost during reinstall");
            File.WriteAllText(SysPath.Combine(profile,ReportsFile),"{\"privateDefault\":false,\"last\":\"12345\",\"records\":{\"12345\":\"listed\"}}");
            var listed=new Wizard(profile,outputFolder,null);
            listed.TestView();
            Await(listed.Next());
            listed.Find<TextBox>("Number").Text="12345";
            Expect(listed.Decision()=="skip:"&&listed.Find<TextBlock>("Disclosure").Text==listed.Word("Receipt_listed"),"Already listed team");
            Expect(listed.Find<RadioButton>("Share").Visibility==Visibility.Collapsed&&listed.Find<RadioButton>("Private").Visibility==Visibility.Collapsed,"Misleading repeat choice");
            Draw(listed,output,"existing-"+lang);
            listed.window.Close();
            File.WriteAllText(SysPath.Combine(profile,ReportsFile),"{}");
            var broken=new Wizard(profile,outputFolder,null);
            Await(broken.Next());
            broken.Find<TextBox>("Number").Text="12345";
            Expect(broken.Decision()=="skip:"&&broken.invalidState,"Unreadable prior preference must disable sharing");
            string quiet=SysPath.Combine(tmp,lang,"Silent","OpenTeamHQ");
            Expect(Install(quiet,null)==0,"Silent deployment fixture");
            Expect(!IsSafePath(outputFolder) && !IsSafePath(tmp),"Existing unrelated files must be protected");
        }
        return 0;
    }
}
