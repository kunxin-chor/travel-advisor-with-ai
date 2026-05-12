document.addEventListener("DOMContentLoaded", function(){
    const mapConfig = initMap(1.2938,  103.8540, "map");

    const recommendBtn = document.querySelector("#recommend-btn");
    recommendBtn.addEventListener("click", async function(){
        const recommendLoading = document.querySelector("#recommend-loading");
        const recommendError = document.querySelector("#recommend-error");
        const recommendResults = document.querySelector("#recommend-results");
        
        recommendLoading.innerHTML = "Getting recommendations...";
        recommendError.innerHTML = "";
        recommendResults.innerHTML = "";
        
        try {
            const recommendTerms = document.querySelector("#recommend-terms").value;
            const center = mapConfig.map.getBounds().getCenter();
            const response = await recommend(center.lat, center.lng, recommendTerms);
            displayRecommendations(mapConfig, response);
            recommendLoading.innerHTML = "";
        } catch (error) {
            recommendLoading.innerHTML = "";
            recommendError.innerHTML = "Error: " + error.message;
        }
    })

})