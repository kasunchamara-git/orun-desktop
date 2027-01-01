Unicode True
!include "MUI2.nsh"
!include "x64.nsh"
Name "Orun · The Debt of Rain"
OutFile "${OUTPUT}"
InstallDir "$LOCALAPPDATA\Programs\Orun"
RequestExecutionLevel user
SetCompressor zlib
!define MUI_ICON "${ICON}"
!define MUI_UNICON "${ICON}"
!define APPKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\OrunDesktop"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\runtime\Orun.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Orun requires 64-bit Windows."
    Abort
  ${EndIf}
!ifdef HD
  IfFileExists "$EXEDIR\Orun-Data\catalog.json" +3
  MessageBox MB_ICONSTOP "Keep the Orun-Data folder beside Setup."
  Abort
!endif
FunctionEnd
Section "Game"
  SetShellVarContext current
  SetOutPath "$INSTDIR\runtime"
  File /r "${BUILD}\runtime\*.*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$DESKTOP\Orun.lnk" "$INSTDIR\runtime\Orun.exe" "" "$INSTDIR\runtime\resources\app\desktop\Orun.ico"
  CreateShortcut "$SMPROGRAMS\Orun.lnk" "$INSTDIR\runtime\Orun.exe" "" "$INSTDIR\runtime\resources\app\desktop\Orun.ico"
  WriteRegStr HKCU "${APPKEY}" "DisplayName" "Orun · The Debt of Rain"
  WriteRegStr HKCU "${APPKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${APPKEY}" "DisplayIcon" "$INSTDIR\runtime\resources\app\desktop\Orun.ico"
  WriteRegStr HKCU "${APPKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
!ifdef HD
  AddSize 11468800
  CreateDirectory "$INSTDIR\runtime\resources\app\public\assets\stonework"
  Delete "$INSTDIR\runtime\resources\app\public\assets\stonework\catalog.json"
  !include "${BUILD}/pack.nsh"
  Goto copied
  copyFailed:
    MessageBox MB_ICONSTOP "HD files could not be copied. Check the free space and Orun-Data folder. The standard game remains installed."
    Abort
  copied:
!endif
SectionEnd
Section "Uninstall"
  SetShellVarContext current
  !include "${BUILD}/remove.nsh"
  Delete "$DESKTOP\Orun.lnk"
  Delete "$SMPROGRAMS\Orun.lnk"
  DeleteRegKey HKCU "${APPKEY}"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
SectionEnd
