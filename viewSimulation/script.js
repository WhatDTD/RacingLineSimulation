const canvas = document.querySelector("#canvas");
const engine = new BABYLON.Engine(canvas);
const scene = new BABYLON.Scene(engine);

scene.clearColor = new BABYLON.Color3(0.8, 0.8, 0.8);
const hostname = window.location.hostname;
let folder = "";
if (hostname !== "localhost" && hostname !== "127.0.0.1") {
  folder = "/RacingLineSimulation";
} 
scene.environmentTexture = BABYLON.CubeTexture.CreateFromPrefilteredData(`${folder}/assets/environment.env`, scene);

//--- Free Camera ---
const defaultSpeed = 2;
let speed = defaultSpeed;

//Free Camera
const camera = new BABYLON.FreeCamera(
  "camera",
  new BABYLON.Vector3(-320, 1262, 409),
  scene
);
/*
camera.inputs.clear();
camera.inputs.add({
  _keys: [],
  _onKeyDown: null,
  _onKeyUp: null,
  _onLostFocus: null,

  getClassName() { return "CustomCameraWasdInput"; },
  getSimpleName() { return "wasd"; },

  attachControl(noPreventDefault) {
    const _this = this;
    this._onKeyDown = (evt) => {
      if (!_this._keys.includes(evt.code)) _this._keys.push(evt.code);
    };
    this._onKeyUp = (evt) => {
      const i = _this._keys.indexOf(evt.code);
      if (i >= 0) _this._keys.splice(i, 1);
    };
    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
  },

  detachControl() {
    const engine = this.camera.getEngine();
    const element = engine.getInputElement();
    if (this._onKeyDown) {
      element.removeEventListener("keydown", this._onKeyDown);
      element.removeEventListener("keyup", this._onKeyUp);
      BABYLON.Tools.UnregisterTopRootEvents(canvas, [{ name: "blur", handler: this._onLostFocus }]);
      this._keys = [];
      this._onKeyDown = null;
      this._onKeyUp = null;
    }
  },

  checkInputs() {
    if (!this._keys.length) return;
    const camera = this.camera; 
    const forward = camera.getDirection(BABYLON.Vector3.Forward());
    const right = camera.getDirection(BABYLON.Vector3.Right());
    if (this._keys.includes("ArrowUp")) camera.position.addInPlace(forward.scale(speed));
    if (this._keys.includes("ArrowDown")) camera.position.addInPlace(forward.scale(-speed));
    if (this._keys.includes("ArrowLeft")) camera.position.addInPlace(right.scale(-speed));
    if (this._keys.includes("ArrowRight")) camera.position.addInPlace(right.scale(speed));
  }
});

camera.inputs.add({
  _onPointerDown: null,
  _onPointerMove: null,
  _onPointerUp: null,
  _isPointerDown: false,
  _previousX: 0,
  _previousY: 0,
  sensibility: 0.003,

  getClassName() { return "CustomCameraMouseInput"; },
  getSimpleName() { return "mouse"; },

  attachControl(noPreventDefault) {
    const _this = this;

    this._onPointerDown = (evt) => {
      _this._isPointerDown = true;
      _this._previousX = evt.clientX;
      _this._previousY = evt.clientY;
    };

    this._onPointerMove = (evt) => {
      if (!_this._isPointerDown) return;
      const dx = evt.clientX - _this._previousX;
      const dy = evt.clientY - _this._previousY;
      _this.camera.rotation.y += dx * _this.sensibility;
      _this.camera.rotation.x += dy * _this.sensibility;
      _this._previousX = evt.clientX;
      _this._previousY = evt.clientY;
    };

    this._onPointerUp = () => {
      _this._isPointerDown = false;
    };

    window.addEventListener("pointerdown", this._onPointerDown);
    window.addEventListener("pointermove", this._onPointerMove);
    window.addEventListener("pointerup", this._onPointerUp);
  },

  detachControl() {
    window.removeEventListener("pointerdown", this._onPointerDown);
    window.removeEventListener("pointermove", this._onPointerMove);
    window.removeEventListener("pointerup", this._onPointerUp);
    this._isPointerDown = false;
  },

  checkInputs() {}
});
*/
camera.attachControl(canvas, true);
camera.rotation = new BABYLON.Vector3(1.42, 1.5185, 0);
let fovChange = 0.0005;

//Free Camera Keyboard inputs
//Camera Speed while holding Shift
window.addEventListener("keydown", (e) => {
  if (e.shiftKey) {
    camera.speed = 0.5;
  }
});

window.addEventListener("keyup", (e) => {
  if (!e.shiftKey) {
    camera.speed = defaultSpeed;
  }
});


//Camera Speed while holding Ctrl
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey) {
    camera.speed = 15;
  }
});

window.addEventListener("keyup", (e) => {
  if (!e.ctrlKey) {
    camera.speed = defaultSpeed;
  }
});

window.addEventListener("wheel", (e)=>{
  camera.fov += e.deltaY * fovChange;
  if(camera.fov < 0.08){
    camera.fov = 0.08;
  }

    if(camera.fov > 2.9){
    camera.fov = 2.9;
  }
});

//camera fov reset: Shift+f
window.addEventListener("keydown", (e)=>{
  if(e.key === "F") camera.fov = 0.8;
});

//-------




const light = new BABYLON.PointLight("light", new BABYLON.Vector3(10, 10, 0), scene);

let colorList = [ {r: 0, g: 0.1, b: 0.6}, //Blue
                  {r: 0.6, g: 0, b: 0}, //Red
                  {r: 0.06, g: 0.6, b: 0}, //Green
                  {r: 0.8, g: 0.5, b: 0}, //Yellow
                  {r: 0, g: 0.5, b: 0.6}, //BlueSky
                  {r: 0.6, g: 0.1, b: 0.5}, //Magenta
                  {r: 0.9, g: 0.2, b: 0}, //Orange
                  {r: 0.3, g: 0, b: 0.4}, //Purple
                  {r: 1, g: 0.8, b: 0.9}, //Pink
                  {r: 1, g: 1, b: 1}, //White
                  {r: 0, g: 0, b: 0} //Black
]

let cameras = ["driverCam", "Tcam", "bumperCam", "onboard1", "onboard2", "onboard3", "topView", "chase"];
let currentCamera = 0;
let currentCar = 0;

let colorCounter = 0;

let trackMesh;
let simulationsList = [];
let bestSimulation;
let worstSimulation;


let trackMeshLoaded = false;
let simulationLoaded = false;

let isAnimationPaused = true;
let timeLineUpdateAvailable = true;



//Additional Key Inputs

//Hide Lines if H key is pressed
let showLines = true;
window.addEventListener("keydown", (e) => {
  if (e.key === "h") {
    showLines = !showLines;
    simulationsList.forEach(simulation => {
      simulation.showLine(showLines);
    });
  }
});




//import Track
const importTrackModel = document.querySelector('#importTrackModel');

importTrackModel.addEventListener("change", async (e) =>{
  const file = e.target.files[0];
  if (!file) return;


  const url = URL.createObjectURL(file);

  if(trackMesh) trackMesh.dispose();

  engine.displayLoadingUI();
  const sceneSystem = scene.useRightHandedSystem;
  scene.useRightHandedSystem = false;
  BABYLON.SceneLoader.ImportMeshAsync("", "", file, scene)
    .then((result) => {
        engine.hideLoadingUI();
        scene.useRightHandedSystem = sceneSystem;

        trackMesh = result.meshes[0];
        trackMeshLoaded = true;
    });
});



//import Simulation

const importSimulation = document.querySelector('#importSimulation');

importSimulation.addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) {
    return;
  }

  resetAnimations();
  pauseAnimations();

  //decompression process
  let simJson;
  try{
    const decompressedStream = file.stream().pipeThrough(new DecompressionStream("gzip"));
    simJson = await new Response(decompressedStream).text();
  } catch (err) {
    //to support uncompressed files
    simJson = await file.text();
  }
  const simulation = JSON.parse(simJson);
  const simulationAnimation = await new SimulationAnimation(simulation, file.name, scene, engine);
  if(!bestSimulation || await simulationAnimation.simulatedLap.totalTime < bestSimulation.simulatedLap.totalTime) bestSimulation = await simulationAnimation;
  if(!worstSimulation || await simulationAnimation.simulatedLap.totalTime > worstSimulation.simulatedLap.totalTime) worstSimulation = await simulationAnimation;
  updateTimeLineValues();
  simulationLoaded = true;
  simulationsList.push(simulationAnimation);
  beginAnimations(0);
  pauseAnimations();
  drawTrackMap();

  if(simulationsList.length < 2){
    simulationAnimation.setSimulationColor(colorList[colorCounter], false);
  }else if(simulationsList.length == 2){
    simulationsList[0].setSimulationColor(colorList[colorCounter-1]);
    simulationAnimation.setSimulationColor(colorList[colorCounter]);
  }else{
    simulationAnimation.setSimulationColor(colorList[colorCounter]);
  }

  calculateSectors();
  simulationAnimation.showLine(showLines);
  if(simulationsList) currentCar = simulationsList.length-1;
  currentCamera = cameras.indexOf("topView");
  updateSimulationsRender(currentCamera);
  calculateLapStats(await simulationAnimation);
  colorCounter++;
  if(colorCounter > colorList.length-1) colorCounter = 0;
});


const clearSimulationsButton = document.querySelector('#clearSimulations');
clearSimulationsButton.addEventListener('click', () => {
  simulationsList.forEach(simulation => {
      simulation.deleteMeshes();
  });
  scene.useRightHandedSystem = false;
  scene.activeCamera = camera;
  colorCounter = 0;
  currentCar = 0;
  simulationsList = [];
  bestSimulation = null;
  worstSimulation = null;
  simulationLoaded = false;
  resetTimeLine();
  clearTrackMap();
  simulationInfoDefault();
  defaultStats();
});

const animationUiElement = {html: document.querySelector("#animationUi"), visible: true};

function hideShowAnimationUiPlayer(){
    if(animationUiElement.visible){
        animationUiElement.html.style.display = 'none';
        animationUiElement.visible = false;
    }else{
        animationUiElement.html.style.display = 'grid';
        animationUiElement.visible = true;
    }
}


const nextCarButton = document.querySelector("#nextCar");
nextCarButton.addEventListener("click", () =>{
  nextCar();
  updateStats();
});

const prevCarButton = document.querySelector("#prevCar");
prevCarButton.addEventListener("click", () =>{
  prevCar();
  updateStats();
});

//Keyboard next/previous Car Keys

//PreviosCar
window.addEventListener("keydown", (e) => {
  if (e.key === "z") {
    prevCar();
    updateStats();
  }
});

//NextCar
window.addEventListener("keydown", (e) => {
  if (e.key === "x") {
    nextCar();
    updateStats();
  }
});

const nextCameraButton = document.querySelector("#nextCamera");
nextCameraButton.addEventListener("click", () =>{
  nextCamera();
});

//Cameras Keyboard
window.addEventListener("keydown", (e) => {
  switch(e.key){
    case "1":
    case "2":
    case "3":
    case "4":
    case "5":
    case "6":
    case "7":
    case "8":
      scene.useRightHandedSystem = true;
      currentCamera = Number(e.key)-1;
      updateSimulationsRender(currentCamera);
      simulationsList[currentCar].switchToCamera(cameras[currentCamera]);
      break;
    case "9":
      scene.useRightHandedSystem = false;
      currentCamera = -1;
      updateSimulationsRender(currentCamera);
      scene.activeCamera = camera;
      break;
  }
});

//scene.animationTimeScale


const playPauseButton = document.querySelector("#playPause");
playPauseButton.addEventListener("click", () => {
  if(worstSimulation){
    if(isAnimationPaused){
      resumeAnimations();
    }else{
      pauseAnimations();
    }
  }
});

//Play/Pause Key
window.addEventListener("keydown", (e) => {
  if (e.key === "p") {
    if(worstSimulation){
      if(isAnimationPaused){
        resumeAnimations();
      }else{
        pauseAnimations();
      }
    }
  }
});

const timeLine = document.querySelector("#timeLine");

timeLine.addEventListener('mouseenter', (e)=>{
  timeLineUpdateAvailable = false;
});
timeLine.addEventListener('mouseleave', (e)=>{
  timeLineUpdateAvailable = true;
});
timeLine.addEventListener("change", (e) =>{
  beginAnimations(timeLine.value);
  if(isAnimationPaused){
    setTimeout(() => {
      pauseAnimations();
    }, 1);
  }
});

//skip/goBack Keys
window.addEventListener("keydown", (e) => {
  switch(e.key){
    case ",":
      timeLine.value = Number(timeLine.value)-1;
      beginAnimations(timeLine.value);
      if(isAnimationPaused){
        setTimeout(() => {
          pauseAnimations();
        }, 1);
      }
      break;
    case ".":
      timeLine.value = Number(timeLine.value)+1;
      beginAnimations(timeLine.value);
      if(isAnimationPaused){
        setTimeout(() => {
          pauseAnimations();
        }, 1);
      }
      break;
    case ";":
      timeLine.value = Number(timeLine.value)-3*60;
      beginAnimations(timeLine.value);
      if(isAnimationPaused){
        setTimeout(() => {
          pauseAnimations();
        }, 1);
      }
      break;
    case ":":
      timeLine.value = Number(timeLine.value)+3*60;
      beginAnimations(timeLine.value);
      if(isAnimationPaused){
        setTimeout(() => {
          pauseAnimations();
        }, 1);
      }
      break;
  }
});

function updateTimeLine(){
  if(!isAnimationPaused && timeLineUpdateAvailable && worstSimulation) timeLine.value = worstSimulation.time * 60;
}

function updateTimeLineValues(){
  timeLine.max = Math.trunc(worstSimulation.totalTime*worstSimulation.FRAME_RATE);
  timeLine.value = 0;
}

function resetTimeLine(){
  timeLine.max = 0;
  timeLine.value = 0;
}

function beginAnimations(startFrame){
  simulationsList.forEach(simulation => {
    simulation.startAnimation(startFrame/60);
  });
}

function pauseAnimations(){
  if(playPauseButton){
    playPauseButton.innerHTML = "<img src='./resources/playIcon.svg' alt='Play/Pause'/>";
    isAnimationPaused = true;
  }
  simulationsList.forEach(simulation => {
    simulation.pauseAnimation();
  });
}


function resumeAnimations(){
  if(playPauseButton){
    playPauseButton.innerHTML = "<img src='./resources/pauseIcon.svg' alt='Play/Pause'/>";
    isAnimationPaused = false;
  }
  simulationsList.forEach(simulation => {
    simulation.resumeAnimation();
  });
}


function resetAnimations(){
  simulationsList.forEach(simulation => {
    simulation.resetAnimation();
  });
}


function nextCar(){
  if(simulationsList.length != 0){
    scene.useRightHandedSystem = true;
    currentCar++;
    if(currentCar >= simulationsList.length) currentCar = 0;
    simulationsList[currentCar].switchToCamera(cameras[currentCamera]);
    if(scene.activeCamera == camera){
      scene.useRightHandedSystem = false;
      updateSimulationsRender(currentCamera);
    }else{
      updateSimulationsRender(currentCamera);
    };
  }
}

function prevCar(){
  if(simulationsList.length != 0){
    scene.useRightHandedSystem = true;
    currentCar--;
    if(currentCar < 0) currentCar = simulationsList.length-1;
    simulationsList[currentCar].switchToCamera(cameras[currentCamera]);
    if(scene.activeCamera == camera){
      scene.useRightHandedSystem = false;
      updateSimulationsRender(currentCamera);
    }else{
      updateSimulationsRender(currentCamera);
    };
  }
}

function nextCamera(){
  if(simulationsList.length){
    if(currentCamera > cameras.length-2){
      scene.useRightHandedSystem = false;
      scene.activeCamera = camera;
      currentCamera = -1;
      updateSimulationsRender(currentCamera);
    }else{
      scene.useRightHandedSystem = true;
      currentCamera++;
      updateSimulationsRender(currentCamera);
      simulationsList[currentCar].switchToCamera(cameras[currentCamera]);
    }
  }
}

function updateSimulationsRender(currentCamera){
  switch (cameras[currentCamera]){
    case "driverCam":
    case "Tcam":
    case "bumperCam":
    case "onboard1":
    case "onboard2":
    case "onboard3":
      simulationsList.forEach(sim => {
        if(sim == simulationsList[currentCar]){
          sim.carRenderFront();
        }else{
          sim.carRenderBehind();
        }
        sim.lineRenderBehind();
      });
      break;

    case "topView":
      simulationsList.forEach(sim => {
        if(sim == simulationsList[currentCar]){
          sim.carRenderFront();
        }else{
          sim.carRenderBetween();
        }
        sim.lineRenderFront();
      });
      break;

    case "chase":
    default:
      simulationsList.forEach(sim => {
        sim.carRenderBehind();
        sim.lineRenderBehind();
      });
  }
}