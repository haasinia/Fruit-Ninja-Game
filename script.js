
const cameraVideoStream = document.getElementsByClassName('webcam')[0];




//function that draws the hand landmarks 
//Linewidth is not really changing either 
function onResults(results) {
  //if results are loaded and there are hands on the screen
  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {

    const landmarks = results.multiHandLandmarks[0];
    
    // Index finger tip (landmark index 8)
    const indexTip = landmarks[8];

    //global variable 
    window.fingerLandmark = indexTip;
      
      
      
  }else{
    window.fingerLandmark = null;
  }
}


//configuring the model
const hands = new Hands({locateFile: (file) => {
  return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
}});
hands.setOptions({
  maxNumHands: 2,
  modelComplexity: 1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5
});
hands.onResults(onResults);


//live streaming video 


//need to figure out how to print/use data from landmarker 
//Width and Height is not changing in the app, but can figure out while styling 
const camera = new Camera(cameraVideoStream, {
  onFrame: async () => {
    await hands.send({image: cameraVideoStream});
  },
  width: 1280,
  height: 1000
});
camera.start();

 
 

//old livestreaming that wasn't working with media pipe
/*
if(isSupported && navigator.mediaDevices.getUserMedia({video: true})){
    navigator.mediaDevices
    .getUserMedia({video: true})
    .then ((stream) => {
        cameraVideoStream.srcObject = stream;
        cameraVideoStream.play();
    })
}
 */   
