document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const tabs = document.querySelectorAll(".tab-btn");
    const panels = document.querySelectorAll(".tab-panel");
    const ratingSlider = document.getElementById("rating");
    const ratingVal = document.getElementById("rating-val");
    const hasCardSlotToggle = document.getElementById("has_card_slot");
    const isHybridSlotToggle = document.getElementById("is_hybrid_slot");
    const cardCapacitySelect = document.getElementById("card_capacity_gb");
    const cardCapacityGroup = document.querySelector(".card-capacity-group");
    const hybridToggleLabel = document.querySelector(".hybrid-toggle");
    
    const form = document.getElementById("prediction-form");
    const priceDisplay = document.getElementById("price-display");
    const tierBadge = document.getElementById("tier-badge");
    const btnLoader = document.getElementById("btn-loader");
    const btnText = document.querySelector(".btn-predict .btn-text");
    const presetButtons = document.querySelectorAll(".btn-preset");

    // 1. Tab Navigation System
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            panels.forEach(p => p.classList.remove("active"));

            tab.classList.add("active");
            const targetPanel = document.getElementById(tab.dataset.tab);
            if (targetPanel) {
                targetPanel.classList.add("active");
            }
        });
    });

    // 2. Rating Slider Live Value
    ratingSlider.addEventListener("input", (e) => {
        ratingVal.textContent = e.target.value;
    });

    // 3. Card Slot Dependent State Management
    function updateCardSlotState() {
        const hasSlot = hasCardSlotToggle.checked;
        if (hasSlot) {
            cardCapacityGroup.classList.remove("disabled");
            hybridToggleLabel.classList.remove("disabled");
            isHybridSlotToggle.disabled = false;
            cardCapacitySelect.disabled = false;
            if (cardCapacitySelect.value === "0") {
                cardCapacitySelect.value = "1024"; // Default back to 1TB if checked
            }
        } else {
            cardCapacityGroup.classList.add("disabled");
            hybridToggleLabel.classList.add("disabled");
            isHybridSlotToggle.disabled = true;
            isHybridSlotToggle.checked = false;
            cardCapacitySelect.disabled = true;
            cardCapacitySelect.value = "0";
        }
    }
    hasCardSlotToggle.addEventListener("change", updateCardSlotState);
    updateCardSlotState(); // Initialize

    // 4. Load Specifications Preset
    const presets = {
        premium: {
            brand: "Apple",
            rating: 88,
            os_type: "iOS",
            os_version: 16,
            is_foldable: false,
            screen_size_inches: 6.7,
            refresh_rate_hz: "120",
            display_width_px: 1290,
            display_height_px: 2796,
            ram_gb: "8",
            rom_gb: "256",
            primary_rear_mp: 48,
            front_mp: 12,
            secondary_rear_mp: 12,
            tertiary_rear_mp: 12,
            battery_capacity_mah: 4323,
            fast_charging_w: 27,
            has_fast_charging: true,
            has_card_slot: false,
            is_hybrid_slot: false,
            card_capacity_gb: "0"
        },
        midrange: {
            brand: "OnePlus",
            rating: 82,
            os_type: "Android",
            os_version: 13,
            is_foldable: false,
            screen_size_inches: 6.72,
            refresh_rate_hz: "120",
            display_width_px: 1080,
            display_height_px: 2400,
            ram_gb: "8",
            rom_gb: "128",
            primary_rear_mp: 108,
            front_mp: 16,
            secondary_rear_mp: 2,
            tertiary_rear_mp: 2,
            battery_capacity_mah: 5000,
            fast_charging_w: 67,
            has_fast_charging: true,
            has_card_slot: true,
            is_hybrid_slot: true,
            card_capacity_gb: "1024"
        },
        budget: {
            brand: "Realme",
            rating: 74,
            os_type: "Android",
            os_version: 11,
            is_foldable: false,
            screen_size_inches: 6.5,
            refresh_rate_hz: "60",
            display_width_px: 720,
            display_height_px: 1600,
            ram_gb: "4",
            rom_gb: "64",
            primary_rear_mp: 50,
            front_mp: 8,
            secondary_rear_mp: 2,
            tertiary_rear_mp: 0,
            battery_capacity_mah: 5000,
            fast_charging_w: 18,
            has_fast_charging: true,
            has_card_slot: true,
            is_hybrid_slot: false,
            card_capacity_gb: "512"
        }
    };

    presetButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const presetName = btn.dataset.preset;
            const data = presets[presetName];
            if (!data) return;

            // Populate form
            document.getElementById("brand").value = data.brand;
            document.getElementById("rating").value = data.rating;
            ratingVal.textContent = data.rating;
            document.getElementById("os_type").value = data.os_type;
            document.getElementById("os_version").value = data.os_version;
            document.getElementById("is_foldable").checked = data.is_foldable;
            document.getElementById("screen_size_inches").value = data.screen_size_inches;
            document.getElementById("refresh_rate_hz").value = data.refresh_rate_hz;
            document.getElementById("display_width_px").value = data.display_width_px;
            document.getElementById("display_height_px").value = data.display_height_px;
            document.getElementById("ram_gb").value = data.ram_gb;
            document.getElementById("rom_gb").value = data.rom_gb;
            document.getElementById("primary_rear_mp").value = data.primary_rear_mp;
            document.getElementById("front_mp").value = data.front_mp;
            document.getElementById("secondary_rear_mp").value = data.secondary_rear_mp;
            document.getElementById("tertiary_rear_mp").value = data.tertiary_rear_mp;
            document.getElementById("battery_capacity_mah").value = data.battery_capacity_mah;
            document.getElementById("fast_charging_w").value = data.fast_charging_w;
            document.getElementById("has_fast_charging").checked = data.has_fast_charging;
            
            hasCardSlotToggle.checked = data.has_card_slot;
            updateCardSlotState();
            
            isHybridSlotToggle.checked = data.is_hybrid_slot;
            cardCapacitySelect.value = data.card_capacity_gb;

            // Soft highlight on tab controls
            btn.style.transform = "scale(0.95)";
            setTimeout(() => btn.style.transform = "none", 150);
        });
    });

    // 5. Price Animation (Count-up ticker)
    function animatePrice(targetPrice) {
        let start = 0;
        const duration = 1000; // 1s
        const stepTime = 15;
        const totalSteps = duration / stepTime;
        const stepAmount = targetPrice / totalSteps;

        const timer = setInterval(() => {
            start += stepAmount;
            if (start >= targetPrice) {
                clearInterval(timer);
                priceDisplay.textContent = Math.round(targetPrice).toLocaleString("en-IN");
            } else {
                priceDisplay.textContent = Math.round(start).toLocaleString("en-IN");
            }
        }, stepTime);
    }

    // 6. Pricing Tier Classification Classification
    function updateTierBadge(price) {
        tierBadge.className = "classification-badge";
        if (price >= 80000) {
            tierBadge.textContent = "Ultra-Premium Tier";
            tierBadge.classList.add("premium");
        } else if (price >= 40000) {
            tierBadge.textContent = "Flagship Tier";
            tierBadge.classList.add("flagship");
        } else if (price >= 15000) {
            tierBadge.textContent = "Mid-Range Tier";
            tierBadge.classList.add("midrange");
        } else {
            tierBadge.textContent = "Budget Class";
            tierBadge.classList.add("budget");
        }
    }

    // 7. Form Submission Handler
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // Show loading state
        btnLoader.style.display = "block";
        btnText.textContent = "Analyzing specifications...";
        form.classList.add("submitting");

        // Collect form data
        const payload = {
            brand: document.getElementById("brand").value,
            rating: parseFloat(document.getElementById("rating").value),
            os_type: document.getElementById("os_type").value,
            os_version: parseFloat(document.getElementById("os_version").value),
            is_foldable: document.getElementById("is_foldable").checked,
            screen_size_inches: parseFloat(document.getElementById("screen_size_inches").value),
            refresh_rate_hz: parseFloat(document.getElementById("refresh_rate_hz").value),
            display_width_px: parseFloat(document.getElementById("display_width_px").value),
            display_height_px: parseFloat(document.getElementById("display_height_px").value),
            ram_gb: parseFloat(document.getElementById("ram_gb").value),
            rom_gb: parseFloat(document.getElementById("rom_gb").value),
            primary_rear_mp: parseFloat(document.getElementById("primary_rear_mp").value),
            front_mp: parseFloat(document.getElementById("front_mp").value),
            secondary_rear_mp: parseFloat(document.getElementById("secondary_rear_mp").value),
            tertiary_rear_mp: parseFloat(document.getElementById("tertiary_rear_mp").value),
            battery_capacity_mah: parseFloat(document.getElementById("battery_capacity_mah").value),
            fast_charging_w: parseFloat(document.getElementById("fast_charging_w").value),
            has_fast_charging: document.getElementById("has_fast_charging").checked ? 1 : 0,
            has_card_slot: hasCardSlotToggle.checked ? 1 : 0,
            is_hybrid_slot: isHybridSlotToggle.checked ? 1 : 0,
            card_capacity_gb: parseFloat(cardCapacitySelect.value)
        };

        // Submit API POST Request
        fetch("/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error("HTTP prediction request failed.");
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                const price = data.predicted_price;
                animatePrice(price);
                updateTierBadge(price);
            } else {
                alert("Prediction Error: " + data.error);
            }
        })
        .catch(err => {
            alert("Network error: " + err.message);
        })
        .finally(() => {
            // Restore button state
            btnLoader.style.display = "none";
            btnText.textContent = "Predict Market Price";
            form.classList.remove("submitting");
        });
    });
});
