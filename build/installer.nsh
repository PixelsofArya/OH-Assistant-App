!macro customUnInstall
  
  ; This checks if the app is being updated. 
  ; If it's an update, it skips everything below so data is NOT cleared!
  ${ifNot} ${isUpdated}
    
    # 1. Force the uninstaller to look at the normal User's folders, not the Admin's!
    SetShellVarContext current
    
    # 2. Delete the local data folders only on a real uninstall
    RMDir /r "$APPDATA\oh-ssistant-updater"
    RMDir /r "$APPDATA\oh-assistant"
    RMDir /r "$LOCALAPPDATA\oh-assistant"
    RMDir /r "$LOCALAPPDATA\oh-assistant-updater"
    
  ${endIf}

!macroend