const telemetryBox = document.querySelector("#telemetryBox");
telemetryBox.innerHTML = telemetrySvgCode;

const telemetrySvg = document.querySelector("#telemetry");

const telemetryElement = {html: telemetryBox, visible: true};

function hideShowTelemetry(){
    if(telemetryElement.visible){
        telemetryElement.html.style.display = 'none';
        telemetryElement.visible = false;
    }else{
        telemetryElement.html.style.display = 'block';
        telemetryElement.visible = true;
    }
}

const simulationInfoBox = document.querySelector("#simulationInfoBox");
const simulationInfo = document.querySelector("#simulationInfo");
simulationInfoBox.style.display = 'none';

function simulationInfoDefault(){
    simulationInfo.innerHTML = "No Simulation Selected Yet";
}

telemetryBox.addEventListener('mouseenter', (e)=>{
    if(simulationsList[0]) simulationInfo.innerHTML = simulationsList[currentCar].simulatedLap.car.manufacture+" "+
                                                    simulationsList[currentCar].simulatedLap.car.model+"&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"+
                                                    simulationsList[currentCar].name.replace(".RLSsim","")+"&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"+
                                                    secondsToTimeString(simulationsList[currentCar].totalTime, 3);
    simulationInfoBox.style.display = 'block';
});

telemetryBox.addEventListener('mouseleave', (e)=>{
    simulationInfoBox.style.display = 'none';
});

const RPMbarEl = telemetrySvg.querySelector("#RPMbar");
const RPMel = telemetrySvg.querySelector("#RPMvalue");

const brakeBarEl = telemetrySvg.querySelector("#brakeBar");
const throttleBarEl = telemetrySvg.querySelector("#throttleBar");

const energyBrakeBar = telemetrySvg.querySelector("#energyBrakeBar");
const energyPowerBar = telemetrySvg.querySelector("#energyPowerBar");

const gearEl = telemetrySvg.querySelector("#gear");
const speedEl = telemetrySvg.querySelector("#speed");

const rollRotatingElement = telemetrySvg.querySelector("#rollRotatingElement");
const rollEl = telemetrySvg.querySelector("#rollValue");

const deltaEl = telemetrySvg.querySelector("#delta");


function updateTelemetry(){
    if(!simulationsList[currentCar]){ 
        resetTelemetry() 
        return;
    }

    const currentNode = Math.trunc(simulationsList[currentCar].currentNode);

    RPMbarEl.max = simulationsList[currentCar].simulatedLap.car.gearBox.RPM.max;
    RPMbarEl.min = simulationsList[currentCar].simulatedLap.car.gearBox.RPM.idle;

    let RPM = simulationsList[currentCar].simulatedLap.nodes[currentNode].RPM;

    changeSvgBar(RPMbarEl, (RPM/RPMbarEl.max));
    RPMel.innerHTML = Math.round(RPM);

    let brake = simulationsList[currentCar].simulatedLap.nodes[currentNode].brake;
    changeSvgBar(brakeBarEl, brake/100);

    let throttle = simulationsList[currentCar].simulatedLap.nodes[currentNode].throttle;
    changeSvgBar(throttleBarEl, throttle/100);

    let gear = simulationsList[currentCar].simulatedLap.nodes[currentNode].gear;
    gearEl.innerHTML = gear <= 0 ? "N" : gear;

    let maxEnergyonPower = simulationsList[currentCar].totalEnergyOnPowerKJ;
    let maxEnergyonBrake = simulationsList[currentCar].totalEnergyOnBrakeKJ;

    let energyOnPowerKJ = simulationsList[currentCar].currentEnergyOnPowerKJ;
    let energyOnBrakeKJ = simulationsList[currentCar].currentEnergyOnBrakeKJ;

    changeSvgBar(energyPowerBar, energyOnPowerKJ/maxEnergyonPower);
    changeSvgBar(energyBrakeBar, energyOnBrakeKJ/maxEnergyonBrake);

    let speed = simulationsList[currentCar].simulatedLap.nodes[currentNode].V*3.6;
    speedEl.innerHTML = Math.round(speed);

    let roll = simulationsList[currentCar].simulatedLap.nodes[currentNode].roll;
    rollEl.innerHTML = Math.round(roll*(180/Math.PI))*Math.sign(simulationsList[currentCar].simulatedLap.nodes[currentNode].wheelsAngle);
    rollRotatingElement.style.rotate = `${roll}rad`;

    let delta = deltaToBest(simulationsList[currentCar]);
    deltaEl.innerHTML = (delta >= 0 ? "+" : "")+delta.toFixed(3);
    if(delta < 0){
        deltaEl.style.fill = "#16c419";
    }else if(delta > 0){
        deltaEl.style.fill = "#d11104";
    }else{
        deltaEl.style.fill = "#ffffff";
    }
}

function changeSvgBar(bar, value){
    const totalLength = bar.getTotalLength();
    const finalValue = Math.max(0, Math.min(100, Math.min(value*100, 100)));
    bar.style.strokeDasharray = totalLength;
    bar.style.strokeDashoffset = totalLength - (totalLength * (finalValue / 100));
    bar.style.opacity = finalValue <= 0 ? '0' : '1';
}

function resetTelemetry(){
    changeSvgBar(RPMbarEl, 1);
    RPMel.innerHTML = 0;

    changeSvgBar(brakeBarEl, 1);

    changeSvgBar(throttleBarEl, 1);

    gearEl.innerHTML = "N";
    
    changeSvgBar(energyPowerBar, 1);
    changeSvgBar(energyBrakeBar, 1);

    speedEl.innerHTML = 0;

    rollEl.innerHTML = 0;
    rollRotatingElement.style.rotate = "0rad";

    deltaEl.innerHTML = "+0.000";
    deltaEl.style.fill = "#ffffff";
}

function deltaToBest(lap){
    if(!bestSimulation) return;
    if(bestSimulation == lap) return 0;

    let currentCarNormalizedPos = lap.distanceTravelled / lap.totalDistance;
    let currentCarPosition = bestSimulation.totalDistance * currentCarNormalizedPos;
    let distanceGap = bestSimulation.distanceTravelled - currentCarPosition;

    let Vcur = lap.simulatedLap.nodes[Math.trunc(lap.currentNode)].V;
    let Vbest = bestSimulation.simulatedLap.nodes[Math.trunc(bestSimulation.currentNode)].V;

    let delta = distanceGap/((Vcur+Vbest)/2);

    if(bestSimulation.totalDistance == bestSimulation.distanceTravelled){
        return lap.totalTime - bestSimulation.totalTime;
    }else{
        return delta;
    }
}

function secondsToTimeString(time, decimals){
    let str;
    let m = Math.trunc(time/60);
    str = m +":"
    let s = Math.trunc((time/60 - m)*60);
    let mill = Math.trunc((time - Math.trunc(time))*(10**decimals));
    s = String(s).padStart(2, "0");
    mill = String(mill).padStart(decimals, "0");
    return str+s+"."+mill;
}

engine.runRenderLoop(() => {
    updateTelemetry();
    updateTimeLine();
    drawGmeter();
    drawTrackMapPoints();
    calculateSimulationsTransparency();
    scene.render();
});