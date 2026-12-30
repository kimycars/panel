' Arranca el panel del iPad sin ventana. Lo lanza el acceso de la carpeta Inicio de Windows.
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
sh.Run "node server.js", 0, False
