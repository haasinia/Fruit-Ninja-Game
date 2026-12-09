//imports and constants
import * as THREE from 'three';
const GRAVITY = -9.8;
let activeFruits = [];
let LastFruitSpawn = 0.0;
const spawnRate = 3.0;
const button = document.getElementById("start");
const resetButton = document.getElementById("reset");

let livesImg = document.querySelector('.score img');
const status = document.getElementById("scoreText");
let numSliced = 0;
const sliced = document.getElementById("sliced");
let scoreTracker = 3;

//initialize three.js with the canvas in the HTML file 
function initThree() {
  const canvas = document.querySelector('.output_canvas');
  if (!canvas) {
    console.error('Could not find canvas with class .output_canvas');
    return;
  }

  // Calculate dimensions for half screen width (side-by-side)
  const width = window.innerWidth / 2;
  const height = window.innerHeight - 80;

  // Pass HTML canvas to WebGLRenderer
  //this takes the scene and actually creates the objects 
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: false,
    antialias: true
  });
  //render in the size of the scene
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  //creating the scene 
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
  //camera is so we can see what is happening 
  camera.position.z = 10;


  //background for the scene (fruit ninja)
  const loader = new THREE.TextureLoader();
  const bgTexture = loader.load('images.jpg');
  bgTexture.colorSpace = THREE.SRGBColorSpace;

  scene.background = bgTexture;


  //this is the function that handles most of the velocity and position vectors (where the fruits start)
  function spawnFruit(fruit){

  //start the fruit in a random position under the screen
  fruit.position.x = THREE.MathUtils.randFloat(-3,3);
  fruit.position.y = -5;
  fruit.position.z =0;

  //since velocity is not a pre-built attribute of a THREE object, velocity must be represented by 3D Vector
  fruit.velocity = new THREE.Vector3();
  //initial velocity (ONLY FOR X AND Y)
  fruit.velocity.x = -fruit.position.x * THREE.MathUtils.randFloat(0.4,0.8);
  fruit.velocity.y = THREE.MathUtils.randFloat(12,16);
  fruit.velocity.z = 0;

  //actually add the "fruit" onto the screen, and then put it in the array 
  scene.add(fruit);
  activeFruits.push(fruit);
}

//this function sets the motion
  function updateFruits(changeInTime){ 
  //loop through the fruits that are "active" and stored in the array backwards (because we are using splice)
  for(let i = activeFruits.length-1; i >= 0; i--){
      let fruit = activeFruits[i];
      //changing y value by each change in time (seconds)
      //velocity = velocity + (-9.8 * delta(t)) (v = gt)
      fruit.velocity.y += (GRAVITY * changeInTime);

      //position = xi + v*delta(t)
      //change x and y position based on the velocity 
      fruit.position.x += (fruit.velocity.x * changeInTime);
      fruit.position.y += (fruit.velocity.y * changeInTime);

     

      // score tracker logic, if the fruit position is lower than where it spawned, then reduce the score tracker by 1. 
      if(fruit.position.y < -8){
          scoreTracker--;
          //check what the score is
          if(scoreTracker === 2){
            livesImg.src = "2heart.png";
          } 
          if(scoreTracker === 1){
            livesImg.src = "1Heart.png"
          }
          if(scoreTracker === 0){
            livesImg.src ="GameOVer.png"
            status.innerHTML = "Game Over! Try Again?"
          }
          //remove the fruit from the screen 
        scene.remove(fruit);
        
        //remove the fruit at index specified
        activeFruits.splice(i,1);
      }


  }
}

//timer created to keep track of time 
const timer = new THREE.Timer();

timer.connect(document);

  //this is so that the canvas and webcam take up the same amount of space regardless of width/height 
  window.addEventListener('resize', () => {
    const newWidth = window.innerWidth / 2;
    const newHeight = window.innerHeight - 80;
    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(newWidth, newHeight);
  });
  

  //animation spawns the fruits on the screen 
  function animate() {
    //update the timer to see how many seconds have elapsed
    timer.update();
    //check if game is over
     if(scoreTracker <= 0){
          return;
        }

    //THREE.js method
    requestAnimationFrame(animate);

    //the change in time 
    const delta = timer.getDelta();
    //the variable that keeps track of the last time that a fruit was spawned
    LastFruitSpawn += delta;
    //only spawn after 2 seconds 
    if(LastFruitSpawn >= spawnRate){
      //light for better rendering 
      const light = new THREE.AmbientLight(0xffffff);
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
      scene.add(directionalLight);
      scene.add(light);

      //creating the cube 
      const geometry = new THREE.BoxGeometry(1, 1.5, 1);
      //sconst colors = [0x7209B7, 0x2A9D8F, 0xE63946, 0x3A0CA3, 0xE85D04]
      //just a different color 
      const material = new THREE.MeshStandardMaterial({color: 0xFAFA33});
      const cube = new THREE.Mesh(geometry, material);
      //to have them show up in the screen
      spawnFruit(cube);

      //reset spawn timestamp
      LastFruitSpawn = 0.0;

    }

    //if finger is detected by mediapipe 
    if(window.fingerLandmark){
      //tuning handcoordinate from mediapipe to translate to the scene 
      let handCoordinateX = ((1-window.fingerLandmark.x) * 2)- 1;
      let handCoordinateY = (((1-window.fingerLandmark.y) * 2)- 1);
  
      //loop through active fruits 
      for(let i = activeFruits.length-1; i >= 0; i--){
        let fruit = activeFruits[i];
        let fruitPosition = fruit.position.clone();
        fruitPosition.project(camera);

        //difference in x and y position
        let dx = fruitPosition.x - handCoordinateX;
        let dy = fruitPosition.y - handCoordinateY;


        //standard distance formula
        let distance = Math.sqrt((dx*dx) + (dy * dy));

        //allowance of 0.20 pixels to remove the fruit if you sliced it 
        if(distance < 0.20){
          numSliced++;
          sliced.innerHTML = "Fruits Sliced: " + numSliced;
          scene.remove(fruit);
          activeFruits.splice(i,1);
        }
        
      }


    }


    //update fruits each animation run 
    updateFruits(delta);
    //render fruits each animation run
    renderer.render(scene, camera);
  }
  //reset timer so it only starts when start button is clicked not when the webpage is 
  button.addEventListener('click', function(){
    timer.reset();
    animate();
  });
  //animate();
}

//reset button logic
resetButton.addEventListener('click', function(){
    scoreTracker = 3;
    status.innerHTML = "Lives:"
    livesImg.src = "FullHearts.png";
    numSliced = 0;
    sliced.innerHTML = "Fruits Sliced: " + numSliced;
});


//only calls initThree AFTER HTML is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initThree);
} else {
  initThree();
}



