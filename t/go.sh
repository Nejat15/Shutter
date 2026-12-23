# go.sh name : runs t/name.js, makes contact sheet of all shots in order
cd /home/claude/game; rm -f t/$1_*.png; python3 t/run.py t/$1.js t/$1_ ${2:-960} ${3:-600} ${4:-dev} 2>&1 | grep -v -e 'ReadPixels'
python3 t/sheet.py t/sheet_$1.png $(grep -o '//SHOT .*' t/$1.js | sed "s#//SHOT \(.*\)#t/$1_\1.png#")
