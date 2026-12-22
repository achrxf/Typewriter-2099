; Typewriter 2099 installer: for this user only, no administrator rights
Unicode true
!include "MUI2.nsh"
Name "Typewriter 2099"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Typewriter 2099"
InstallDirRegKey HKCU "Software\Typewriter2099" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
VIProductVersion "${VER}.0"
VIAddVersionKey "ProductName" "Typewriter 2099"
VIAddVersionKey "FileDescription" "Typewriter 2099 installer"
VIAddVersionKey "FileVersion" "${VER}"
VIAddVersionKey "ProductVersion" "${VER}"
VIAddVersionKey "CompanyName" "Achraf El Ghaffouli"
VIAddVersionKey "LegalCopyright" "Achraf El Ghaffouli"
!define MUI_ICON "${ICO}"
!define MUI_UNICON "${ICO}"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\Typewriter 2099.exe"
!define MUI_FINISHPAGE_SHOWREADME ""
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Create a desktop shortcut"
!define MUI_FINISHPAGE_SHOWREADME_FUNCTION MakeDesk
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!define MUI_UNCONFIRMPAGE_TEXT_TOP "The program will be removed. Your books in Documents\Typewriter 2099 stay where they are."
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!define UK "Software\Microsoft\Windows\CurrentVersion\Uninstall\Typewriter2099"
Function MakeDesk
  CreateShortCut "$DESKTOP\Typewriter 2099.lnk" "$INSTDIR\Typewriter 2099.exe" "" "$INSTDIR\Typewriter 2099.exe" 0
FunctionEnd
!macro CLOSEAPP
  ; ask it to close first, so that it can save; only then insist
  nsExec::Exec 'taskkill /IM "Typewriter 2099.exe"'
  Pop $0
  StrCmp $0 "0" 0 +4
  Sleep 3500
  nsExec::Exec 'taskkill /F /IM "Typewriter 2099.exe"'
  Pop $0
!macroend
Section "Typewriter 2099"
  !insertmacro CLOSEAPP
  RMDir /r "$INSTDIR\resources\app"
  SetOutPath "$INSTDIR"
  File /r "${SRC}\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$SMPROGRAMS\Typewriter 2099.lnk" "$INSTDIR\Typewriter 2099.exe" "" "$INSTDIR\Typewriter 2099.exe" 0
  WriteRegStr HKCU "Software\Typewriter2099" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UK}" "DisplayName" "Typewriter 2099"
  WriteRegStr HKCU "${UK}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${UK}" "Publisher" "Achraf El Ghaffouli"
  WriteRegStr HKCU "${UK}" "DisplayIcon" "$INSTDIR\Typewriter 2099.exe"
  WriteRegStr HKCU "${UK}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UK}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${UK}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${UK}" "EstimatedSize" ${KB}
  WriteRegDWORD HKCU "${UK}" "NoModify" 1
  WriteRegDWORD HKCU "${UK}" "NoRepair" 1
SectionEnd
Section "Uninstall"
  !insertmacro CLOSEAPP
  ; only what was installed: never the books, never anything else in the folder
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  !include "${GONE}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Typewriter 2099.lnk"
  Delete "$DESKTOP\Typewriter 2099.lnk"
  DeleteRegKey HKCU "${UK}"
  DeleteRegKey HKCU "Software\Typewriter2099"
SectionEnd
