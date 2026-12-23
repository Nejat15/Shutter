import cv2,numpy as np,sys
out=sys.argv[1]; ims=[cv2.imread(f) for f in sys.argv[2:]]
while len(ims)%2: ims.append(np.zeros_like(ims[0]))
cv2.imwrite(out,np.vstack([np.hstack(ims[i:i+2]) for i in range(0,len(ims),2)]),)
