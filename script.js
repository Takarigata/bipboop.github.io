let morphMesh;
let eye_ball,eye_ball_2;
let closedIndex;
let playMouthAnimation = false;
let bgAudio = true;
let mouthAnimTime = 0; 
const mouthAnimDuration = 0.7; 

const audio = new Audio('shop_music.ogg'); 
audio.loop = true;
audio.volume = 0.08;
audio.autoplay = true;
audio.muted = false; // If browser blocks, you may need to start muted

    // Try to play music on page load
    window.addEventListener('load', () => {
        audio.play().catch(err => {
        console.warn("Autoplay blocked. Waiting for user interaction...");
        // Fallback: play on first user click
        document.body.addEventListener('click', () => audio.play(), { once: true });
    });
});
const skyboxCanvas = document.getElementById('skyboxCanvas');
const skyboxRenderer = new THREE.WebGLRenderer({ canvas: skyboxCanvas, antialias: true });
skyboxRenderer.setClearColor(0x000000, 0); // IMPORTANT

const skyboxScene = new THREE.Scene();
skyboxRenderer.setPixelRatio(window.devicePixelRatio);
skyboxRenderer.setSize(window.innerWidth, window.innerHeight);

const skyboxCamera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
skyboxCamera.position.set(0, 0, 0);

function openSteamPage()
{
    // alert("PROUT");
    window.open("https://store.steampowered.com/app/3370870/Berry_Bury_Berry/", '_blank').focus();
}
function openGithub()
{
    // alert("PROUT");
    window.open("https://github.com/Takarigata/bipboop.github.io", '_blank').focus();
}
const skyboxGeometry = new THREE.SphereGeometry(500, 60, 40);

const loaderTex = new THREE.TextureLoader();
const skyTexture = loaderTex.load('./images/BG2.png');

skyTexture.colorSpace = THREE.SRGBColorSpace;

const skyboxMaterial = new THREE.MeshBasicMaterial({
    map: skyTexture,
    side: THREE.BackSide
});

const skybox = new THREE.Mesh(skyboxGeometry, skyboxMaterial);
skyboxScene.add(skybox);

skyboxCamera.position.set(0, 0, 0);

// Mouse controls for skybox
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };
let rotation = { x: 0, y: 0 };

skyboxCanvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
});

skyboxCanvas.addEventListener('mousemove', (e) => {
    if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;
        
        rotation.y += deltaX * 0.005;
        rotation.x += deltaY * 0.005;
        
        rotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotation.x));
        
        previousMousePosition = { x: e.clientX, y: e.clientY };
    }
});
function ToggleAudio()
{
    bgAudio = !bgAudio;
    audio.volume = bgAudio ? 0.08 : 0;
}
skyboxCanvas.addEventListener('mouseup', () => {
    isDragging = false;
});

skyboxCanvas.addEventListener('mouseleave', () => {
    isDragging = false;
});


const modelCanvas = document.getElementById('modelCanvas');
const modelRenderer = new THREE.WebGLRenderer({ canvas: modelCanvas, antialias: true, alpha: true });
modelRenderer.setSize(modelCanvas.offsetWidth, modelCanvas.offsetHeight);



const modelScene = new THREE.Scene();
const modelCamera = new THREE.PerspectiveCamera(
    50,
    modelCanvas.offsetWidth / modelCanvas.offsetHeight,
    0.1,
    1000
);
modelCamera.position.set(0, 0, 5);

var ambientskyLight = new THREE.AmbientLight(0xcccccc, 0.4);
skyboxScene.add(ambientskyLight);

const fallingObjects = [];
const fallingLoader = new THREE.GLTFLoader();


const FALLING_MODELS = [
    {
        file: './fruits/ana.glb',
        textures: ['./carpet.png'],
        colors: [0x476AFF, 0x2B4CFF, 0x1A33FF] 
    },
    {
        file: './fruits/banana.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xFF0000, 0x56B34D, 0xCC0000]
    },
    {
        file: './fruits/blue.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xA90000, 0xFF1A1A, 0x800000]
        
    },
    {
        file: './fruits/fraise.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xA90000, 0xFF1A1A, 0x800000]
        
    },
    {
        file: './fruits/framb.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xA90000, 0xFF1A1A, 0x800000]
        
    },
    {
        file: './fruits/melon.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xA90000, 0xFF1A1A, 0x800000]
        
    },
    {
        file: './fruits/peach.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xA90000, 0xFF1A1A, 0x800000]
        
    },
    {
        file: './fruits/poire.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xA90000, 0xFF1A1A, 0x800000]
        
    },
    {
        file: './fruits/pomme.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xA90000, 0xFF1A1A, 0x800000]
        
    },
    {
        file: './fruits/pumpkin.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xA90000, 0xFF1A1A, 0x800000]
        
    },
    {
        file: './fruits/violet.glb',
        textures: ['./carpet.png', './images/BG2.png'],
        colors: [0xA90000, 0xFF1A1A, 0x800000]
        
    }
];


setInterval(() => {
    spawnFallingObject();
}, 500); 
// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
modelScene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0x8FD6CE, 0.8);
directionalLight.position.set(5, 5, 5);
modelScene.add(directionalLight);
skyboxScene.add(directionalLight)
skyboxScene.add(ambientLight)

const pointLight = new THREE.PointLight(0x667eea, 1, 100);
pointLight.position.set(-5, 3, 0);
modelScene.add(pointLight);

// Create a sample 3D model (cube with interesting geometry)
const geometry = new THREE.BoxGeometry(2, 2, 2);
const material = new THREE.MeshStandardMaterial({
    color: 0x667eea,
    metalness: 0.7,
    roughness: 0.2,
    emissive: 0x764ba2,
    emissiveIntensity: 1.0
});
let model = new THREE.Mesh(geometry, material);
modelScene.add(model);



function triggerMouthAnimation() {
    if (!morphMesh || closedIndex === undefined) return;

    playMouthAnimation = true;
    mouthAnimTime = 0; // reset timer
}


let time = 0;
function remap(value, istart, istop, ostart, ostop) {
  // Ensure values are numerical to avoid potential errors
  value = Number(value);
  istart = Number(istart);
  istop = Number(istop);
  ostart = Number(ostart);
  ostop = Number(ostop);

  // Perform the mapping calculation
  return ostart + (ostop - ostart) * ((value - istart) / (istop - istart));
}
const lerp = (x, y, a) => x * (1 - a) + y * a;
function animate() {
    requestAnimationFrame(animate);
    time += 0.01;

    for (let i = fallingObjects.length - 1; i >= 0; i--) {

        const obj = fallingObjects[i];

        obj.mesh.position.y -= obj.velocity;
        obj.mesh.rotation.x += 0.02;
        obj.mesh.rotation.y += 0.02;

        // Remove when below screen
        if (obj.mesh.position.y < -10) {
            skyboxScene.remove(obj.mesh);
            fallingObjects.splice(i, 1);
        }
    }
    skybox.rotation.y += 0.0005;  


    const delta = 0.016; 

    if (playMouthAnimation && morphMesh && closedIndex !== undefined) {

       
        mouthAnimTime += delta;

        let t = mouthAnimTime / mouthAnimDuration;

        if (t >= 1) {
           
            t = 1;
            playMouthAnimation = false;
        }

    
        let bs_value = 1 - 2 * Math.abs(t - 0.5); 
        bs_value = remap(bs_value, 0, 1, 1, 0);

        morphMesh.morphTargetInfluences[closedIndex] = bs_value;

        if(eye_ball && eye_ball_2)
        {
            let lerp_t = lerp(0, 1, bs_value);
            let scale_t = remap(lerp_t, 0, 1, 1, 1.5);
            eye_ball.scale.set(scale_t, scale_t, scale_t);
            eye_ball_2.scale.set(scale_t, scale_t, scale_t);
        }

       
    }
    if (!playMouthAnimation && morphMesh && closedIndex !== undefined) {

        morphMesh.morphTargetInfluences[closedIndex] = 1;
        eye_ball.scale.set(1, 1, 1);
        eye_ball_2.scale.set(1, 1, 1);
        mouthAnimTime = 0;
    }

    // console.log(playMouthAnimation);

    skyboxRenderer.render(skyboxScene, skyboxCamera);
    modelRenderer.render(modelScene, modelCamera);
}
animate();


window.addEventListener('resize', () => {

    
    skyboxCamera.aspect = window.innerWidth / window.innerHeight;
    skyboxCamera.updateProjectionMatrix();
    skyboxRenderer.setSize(window.innerWidth, window.innerHeight);

    
    const modelWidth = modelCanvas.offsetWidth;
    const modelHeight = modelCanvas.offsetHeight;
    modelCamera.aspect = modelWidth / modelHeight;
    modelCamera.updateProjectionMatrix();
    modelRenderer.setSize(modelWidth, modelHeight);
});


const AUDIO_FOLDER = 'test/'; 


const AUDIO_FILES = [
    'Argh_01.ogg',
    'Baw_01.ogg',
    'BeeBap_28.ogg',
    'BeeBoh_30.ogg',
    'Beep_01.ogg',
    'Beep_02.ogg',
    'Beep_03.ogg',
    'Beep_04.ogg',
    'Beep_05.ogg',
    'Beep_06.ogg',
    'Beep_07.ogg',
    'Beep_11.ogg',
    'Beep_16.ogg',
    'Beep_22.ogg',
    'Bee_07.ogg',
    'Bee_20.ogg',
    'BLAH_26.ogg',
    'Blap_29.ogg',
    'Blargh_23.ogg',
    'Bleah_24.ogg',
    'Bleep_25.ogg',
    'Bope_13.ogg',
    'Bope_18.ogg',
    'Bope_19.ogg',
    'Boppo_01.ogg',
    'Bop_01.ogg',
    'Bop_02.ogg',
    'Bop_03.ogg',
    'Bop_07.ogg',
    'Bop_14.ogg',
    'Bop_15.ogg',
    'Bop_17.ogg',
    'Bo_01.ogg',
    'Bo_03.ogg',
    'Bo_10.ogg',
    'Bo_12.ogg',
    'Bo_2.ogg',
    'Bo_21.ogg',
    'Bo_31.ogg',
];

let soundFiles = {}; 
let phraseWords = [];
let audioQueue = [];
let currentAudioIndex = 0;
let audioPlayer = new Audio();
let isPlaying = false;

function getRandomNumber(min, max) {
      return Math.random() * (max - min) + min;
    }



function spawnFallingObject() {
    
    const modelData = FALLING_MODELS[
        Math.floor(Math.random() * FALLING_MODELS.length)
    ];

    fallingLoader.load(modelData.file, function (gltf) {

        const obj = gltf.scene;

        obj.position.x = (Math.random() - 0.5) * 20;
        obj.position.y = 10; 
        obj.position.z = -5;

        obj.rotation.x = Math.random() * Math.PI;
        obj.rotation.y = Math.random() * Math.PI;

        const scale = getRandomNumber(0.9, 1.5);
        obj.scale.set(scale, scale, scale);

        if (modelData.textures && modelData.textures.length > 0) {
            const texPath = modelData.textures[
                Math.floor(Math.random() * modelData.textures.length)
            ];

            const texLoader = new THREE.TextureLoader();
            texLoader.load(texPath, function(texture) {
                texture.colorSpace = THREE.SRGBColorSpace;

                obj.traverse((child) => {
                    if (!child.isMesh) return;

              
                    if (Array.isArray(child.material)) {
                        child.material = child.material.map((mat, i) => new THREE.MeshBasicMaterial({
                            map: mat.map || texture,         
                            // color: modelData.colors[i] || 0xffffff,
                            morphTargets: mat.morphTargets || false
                        }));
                    } else {
                        child.material = new THREE.MeshBasicMaterial({
                            map: child.material.map || texture,
                            morphTargets: child.material.morphTargets || false
                        });
                    }
                });
            });

        } else {
            
            obj.traverse((child) => {
                if (!child.isMesh) return;

                if (Array.isArray(child.material)) {
                    child.material = child.material.map((mat) => new THREE.MeshBasicMaterial({
                        map: mat.map || null,
                        color: mat.color || 0xffffff,
                        morphTargets: mat.morphTargets || false
                    }));
                } else {
                    child.material = new THREE.MeshBasicMaterial({
                        map: child.material.map || null,
                        color: child.material.color || 0xffffff,
                        morphTargets: child.material.morphTargets || false
                    });
                }
            });
        }

        skyboxScene.add(obj);

        fallingObjects.push({
            mesh: obj,
            velocity: 0.02 + Math.random() * 0.05
        });

    }, undefined, function (error) {
        console.error('Error loading falling model:', error);
    });
}


function parseAudioFiles() {
    soundFiles = {};
    
    AUDIO_FILES.forEach(file => {
        
        const baseWord = file.split('_')[0].toLowerCase();
        
        
        const fullPath = AUDIO_FOLDER + file;
        
        
        if (!soundFiles[baseWord]) {
            soundFiles[baseWord] = [];
        }
        soundFiles[baseWord].push(fullPath);
    });
    
}

// Initialize on page load
function initSoundboard() {
    parseAudioFiles();
    updateButtonGrid();
}


function updateButtonGrid() {
    const buttonGrid = document.querySelector('.button-grid');
    buttonGrid.innerHTML = ''; 
    
    const words = Object.keys(soundFiles).sort();
    
    console.log(`Creating buttons for ${words.length} words:`, words);
    
    words.forEach(word => {
        const buttonContainer = document.createElement('div');
        buttonContainer.className = 'button-container';
        
        
        const playBtn = document.createElement('button');
        playBtn.className = 'grid-button';
        playBtn.textContent = word.toUpperCase();
        playBtn.title = `Play ${word} (${soundFiles[word].length} variant${soundFiles[word].length > 1 ? 's' : ''})`;
        playBtn.onclick = () => playRandomSound(word);
        
        
        const addBtn = document.createElement('button');
        addBtn.className = 'grid-button';
        addBtn.textContent = '+';
        addBtn.title = `Add ${word} to phrase`;
        addBtn.onclick = () => addWordToPhrase(word);
        
        buttonContainer.appendChild(playBtn);
        buttonContainer.appendChild(addBtn);
        buttonGrid.appendChild(buttonContainer);
    });
    
}


function playRandomSound(word) {
    if (!soundFiles[word] || soundFiles[word].length === 0) {
        console.error(`No sound files for word: ${word}`);
        return;
    }
    playMouthAnimation = true;
    const randomPath = soundFiles[word][Math.floor(Math.random() * soundFiles[word].length)];
    
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    audioPlayer.src = randomPath;
    audioPlayer.play().catch(err => console.error('Error playing sound:', err));
    
 

    playMouthAnimation = true;
}


function addWordToPhrase(word) {
    phraseWords.push(word);
    updatePhraseDisplay();
}


function updatePhraseDisplay() {
    const input = document.getElementById('userInput');
    input.value = phraseWords.join(' ');
}


function clearPhrase() {
    phraseWords = [];
    audioQueue = [];
    currentAudioIndex = 0;
    updatePhraseDisplay();
    
    if (isPlaying) {
        audioPlayer.pause();
        audioPlayer.currentTime = 0;
        isPlaying = false;
    }
    
}


function playPhrase() {
    const input = document.getElementById('userInput')
    phraseWords = input.value.split(' ');
    if (phraseWords.length === 0) {
        alert('Please add some words to the phrase first!');
        return;
    }
    
  
    audioQueue = [];
    currentAudioIndex = 0;
    
    phraseWords.forEach(word => {
        if (soundFiles[word] && soundFiles[word].length > 0) {
            const randomPath = soundFiles[word][Math.floor(Math.random() * soundFiles[word].length)];
            audioQueue.push(randomPath);
        }
    });
    
    if (audioQueue.length > 0) {
        isPlaying = true;
        playNextInQueue();
    }
}

function playNextInQueue() {
    if (currentAudioIndex < audioQueue.length) {
        const path = audioQueue[currentAudioIndex];
        audioPlayer.src = path;
        audioPlayer.play().catch(err => console.error('Error playing sound:', err));
        playMouthAnimation = true;
        currentAudioIndex++;
    } else {
        isPlaying = false;
    }
}


audioPlayer.addEventListener('ended', () => {
    if (isPlaying) {
        playNextInQueue();
    }
});


function handleButtonClick(buttonNumber) {
    console.log(`Button ${buttonNumber} clicked`);
    

    const colors = [0x667eea, 0xe74c3c, 0x2ecc71, 0xf39c12, 0x9b59b6, 0x1abc9c];
    model.material.color.setHex(colors[buttonNumber - 1]);
    
   
    model.scale.set(1.2, 1.2, 1.2);
    setTimeout(() => {
        model.scale.set(1, 1, 1);
    }, 100);
}

function handleSubmit() {
   
    playPhrase();
}


document.getElementById('userInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSubmit();
    }
});


window.addEventListener('DOMContentLoaded', () => {
    initSoundboard();
});


const loader = new THREE.GLTFLoader();

loader.load(
    './cultist/cultist2.glb',
    function (gltf) {

        modelScene.remove(model);

        const loadedModel = gltf.scene;

        morphMesh = null;
        closedIndex = undefined;

        loadedModel.traverse((child) => {

            if (!child.isMesh) return;
            // console.log(child);
            
        
            if(child.name == "Cultist_EyeBall")
            {
                eye_ball = child
                console.log("found eye ball");
            }
            if(child.name == "Cultist_EyeBall__1_")
            {
                eye_ball_2 = child;
                console.log("found eye ball 2 ");
            }
           
            if (child.morphTargetDictionary && 
                child.morphTargetDictionary["Closed"] !== undefined) {

                morphMesh = child;
                
                closedIndex = child.morphTargetDictionary["Closed"];

                console.log("✅ Found mesh with Closed blendshape:", child.name);
                console.log("Closed index:", closedIndex);
            }

            
            let originalMap = child.material.map; 
            child.material = new THREE.MeshBasicMaterial({
                map: originalMap,
                morphTargets: true
            });

        });

        if (!morphMesh) {
            console.log("No mesh with 'Closed' blendshape found.");
        }

        loadedModel.position.set(.5, 0, 0);
        loadedModel.rotation.set(0, -0.5, 0)
        loadedModel.scale.set(3, 3, 3);

        modelScene.add(loadedModel);
        model = loadedModel;
    }
);
