!macro customUnInstall
  # 1. Force the uninstaller to look at the normal User's folders, not the Admin's!
  SetShellVarContext current
  
  # 2. Delete the folders based on your branded Product Name
  RMDir /r "$APPDATA\oh-assistant"
  RMDir /r "$LOCALAPPDATA\oh-assistant-updater"
  
  # 3. Delete the folders based on your original package.json name (just to be safe!)
  RMDir /r "$APPDATA\oh-assistant"
  RMDir /r "$LOCALAPPDATA\oh-assistant-updater"
!macroend