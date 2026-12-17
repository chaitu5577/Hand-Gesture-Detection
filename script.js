let model;

// Get HTML elements
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const result = document.getElementById("result");

// Hand connections
const connections = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20],
    [0, 17]
];

// Load AI Model
async function loadModel() {

    result.innerText = "Loading AI Model...";

    model = await handPoseDetection.createDetector(
        handPoseDetection.SupportedModels.MediaPipeHands,
        {
            runtime: "mediapipe",
            modelType: "full",
            maxHands: 2,
            solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/hands"
        }
    );

    result.innerText = "AI Model Loaded Successfully!";
}

// Start Camera
async function startCamera() {

    const stream = await navigator.mediaDevices.getUserMedia({
        video: true
    });

    video.srcObject = stream;

    video.onloadedmetadata = () => {

        video.play();

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        detectHands();

    };
}

// Detect Hands
async function detectHands() {

    // Detect hands from webcam
    const hands = await model.estimateHands(video);

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw each hand
    for (let hand of hands) {

        let points = hand.keypoints;

        // Draw lines between fingers
        ctx.strokeStyle = "green";
        ctx.lineWidth = 3;

        for (let line of connections) {

            let point1 = points[line[0]];
            let point2 = points[line[1]];

            ctx.beginPath();
            ctx.moveTo(point1.x, point1.y);
            ctx.lineTo(point2.x, point2.y);
            ctx.stroke();

        }

        // Draw points on fingers
        for (let point of points) {

            ctx.beginPath();
            ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);

            ctx.fillStyle = "red";
            ctx.fill();

        }

        // Display hand name
        ctx.fillStyle = "blue";
        ctx.font = "20px Arial";

        ctx.fillText(
            hand.handedness,
            points[0].x,
            points[0].y - 15
        );

    }

    // Display number of hands
    result.innerText = "Hands Detected: " + hands.length;

    // Repeat detection
    requestAnimationFrame(detectHands);
}

// Load model when page opens
loadModel();