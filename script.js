
"use strict";

// ==========================================
// F1 PADDOCK - MAIN JAVASCRIPT
// ==========================================

// Store driver information
let drivers = [];

// Store the user's prediction
let selectedDriver = "";

// ==========================================
// 1. LOAD DRIVER DATA USING AJAX
// ==========================================

async function loadDrivers() {
    const driverList = document.getElementById("driver-list");
    const driverCount = document.getElementById("driver-count");
    const driverError = document.getElementById("driver-error");

    try {
        driverList.innerHTML = "<p>Loading drivers...</p>";

        const response = await fetch("./drivers.txt");

        if (!response.ok) {
            throw new Error("Could not load drivers.txt");
        }

        const data = await response.text();

        if (data.trim() === "") {
            throw new Error("The driver file is empty.");
        }

        const lines = data.trim().split(/\r?\n/);

        drivers = lines.map(function(line) {
            const parts = line.split("|").map(function(item) {
                return item.trim();
            });

            if (
                parts.length !== 3 ||
                parts[0] === "" ||
                parts[1] === "" ||
                parts[2] === "" ||
                !Number.isFinite(Number(parts[2]))
            ) {
                throw new Error("Invalid driver data: " + line);
            }

            return {
                name: parts[0],
                team: parts[1],
                points: Number(parts[2])
            };
        });

        // Sort drivers from most points to least points
        drivers.sort(function(a, b) {
            return b.points - a.points;
        });

        // Update the webpage
        displayDrivers();
        populateDriverOptions();

        driverCount.textContent = drivers.length + " DRIVERS ON THE GRID";
        driverError.textContent = "";

        console.log("Successfully loaded " + drivers.length + " drivers.");

    } catch (error) {
        console.error("Driver loading error:", error);

        driverList.innerHTML = "<p>Unable to load driver standings.</p>";
        driverCount.textContent = "DRIVER DATA UNAVAILABLE";
        driverError.textContent = error.message;
    }
}

// ==========================================
// 2. DISPLAY DRIVER STANDINGS
// ==========================================

function displayDrivers(searchTerm = "") {
    const driverList = document.getElementById("driver-list");

    driverList.innerHTML = "";

    const filteredDrivers = drivers.filter(function(driver) {
        return (
            driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            driver.team.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    if (filteredDrivers.length === 0) {
        driverList.innerHTML = "<p>No drivers found.</p>";
        return;
    }

    filteredDrivers.forEach(function(driver) {
        const position = drivers.indexOf(driver) + 1;

        const card = document.createElement("div");
        card.className = "driver-card";

        card.innerHTML = `
            <p class="driver-position">P${position}</p>
            <h3>${driver.name}</h3>
            <p class="driver-team">${driver.team}</p>
            <p class="driver-points">
                ${driver.points}
                <span>POINTS</span>
            </p>
        `;

        driverList.appendChild(card);
    });
}

// ==========================================
// 3. POPULATE PREDICTION DROPDOWN
// ==========================================

function populateDriverOptions() {
    const select = document.getElementById("driver-choice");

    select.innerHTML = '<option value="">Select a driver</option>';

    drivers.forEach(function(driver) {
        const option = document.createElement("option");

        option.value = driver.name;
        option.textContent = driver.name;

        select.appendChild(option);
    });
}

// ==========================================
// 4. SEARCH DRIVERS
// ==========================================

function searchDrivers() {
    const searchInput = document.getElementById("driver-search");

    searchInput.addEventListener("input", function() {
        displayDrivers(this.value);
    });
}

// ==========================================
// 5. SUBMIT RACE PREDICTION
// ==========================================

function submitPrediction() {
    const select = document.getElementById("driver-choice");
    const result = document.getElementById("prediction-result");

    selectedDriver = select.value;

    if (selectedDriver === "") {
        result.textContent = "Please select a driver first.";
        return;
    }

    result.textContent =
        "Your predicted race winner is " + selectedDriver + "!";

    console.log("User prediction:", selectedDriver);
}

// ==========================================
// 6. RACE INFORMATION
// ==========================================

const races = [
    {
        name: "Australian Grand Prix",
        location: "Melbourne, Australia",
        circuit: "Albert Park Circuit"
    },
    {
        name: "Monaco Grand Prix",
        location: "Monte Carlo, Monaco",
        circuit: "Circuit de Monaco"
    },
    {
        name: "British Grand Prix",
        location: "Silverstone, United Kingdom",
        circuit: "Silverstone Circuit"
    },
    {
        name: "Italian Grand Prix",
        location: "Monza, Italy",
        circuit: "Autodromo Nazionale Monza"
    },
    {
        name: "United States Grand Prix",
        location: "Austin, Texas",
        circuit: "Circuit of The Americas"
    },
    {
        name: "Abu Dhabi Grand Prix",
        location: "Abu Dhabi, UAE",
        circuit: "Yas Marina Circuit"
    }
];

// ==========================================
// 7. DISPLAY RACES
// ==========================================

function displayRaces() {
    const raceList = document.getElementById("race-list");

    raceList.innerHTML = "";

    races.forEach(function(race, index) {
        const card = document.createElement("div");

        card.className = "race-card";

        card.innerHTML = `
            <p class="driver-position">GRAND PRIX ${index + 1}</p>
            <h3>${race.name}</h3>
            <p>${race.location}</p>
            <p>${race.circuit}</p>
        `;

        raceList.appendChild(card);
    });
}

// ==========================================
// 8. START THE DASHBOARD
// ==========================================

function initializeDashboard() {
    console.log("F1 PADDOCK is starting...");

    // Connect webpage events to their functions
    document.getElementById("prediction-button")
        .addEventListener("click", submitPrediction);

    searchDrivers();

    // Display race information
    displayRaces();

    // Retrieve driver data from the text file
    loadDrivers();
}

// Wait until HTML is fully loaded before running JavaScript
document.addEventListener("DOMContentLoaded", initializeDashboard);
