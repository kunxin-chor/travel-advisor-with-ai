function initMap(lat, lng, mapElementID) {
    const coordinate = [lat, lng];
    const map = L.map(mapElementID);
    map.setView(coordinate, 13);

    // Use Google Maps as base layer via GoogleMutant
    const googleLayer = L.gridLayer.googleMutant({
        type: 'roadmap' // options: 'roadmap', 'satellite', 'terrain', 'hybrid'
    }).addTo(map);

    const searchResultLayer = L.layerGroup().addTo(map);

    return {map, searchResultLayer, googleLayer};
}

/**
 * Renders AI recommendation results from the Gemini backend.
 *
 * Expected response shape:
 * {
 *   locations: [
 *     {
 *       name: string,
 *       lat: number,
 *       lng: number,
 *       description: string,
 *       address: string,
 *       source: { uri: string, title: string, placeId: string }
 *     }
 *   ],
 *   sources: [ { uri, title, placeId } ],
 *   groundingSupports: []
 * }
 */
function displayRecommendations(mapConfig, results) {
    mapConfig.searchResultLayer.clearLayers(); // remove all existing marker, if any

    const recommendationResultDisplay = document.querySelector("#recommend-results");
    recommendationResultDisplay.innerHTML = ""; // remove all children elements

    const locations = (results && results.locations) || [];

    locations.forEach(function(location){
        const marker = L.marker([location.lat, location.lng]);
        marker.addTo(mapConfig.searchResultLayer);

        const source = location.source;

        function createPopupContent() {
            return `
                <h1>${location.name}</h1>
                <ul>
                    ${location.address ? `<li>Address: ${location.address}</li>` : ''}
                    ${location.description ? `<li>${location.description}</li>` : ''}
                    ${source && source.uri ? `<li><img src="https://www.google.com/favicon.ico" width="16" height="16" style="vertical-align:middle;"> <a href="${source.uri}" target="_blank" rel="noopener">View on Google Maps</a></li>` : ''}
                </ul>
            `;
        }

        marker.bindPopup(createPopupContent);

        // create the search result
        const resultElement = document.createElement('div');
        resultElement.className = 'result-item';

        resultElement.innerHTML = `
            <div class="result-info">
                <div class="result-name">${location.name}</div>
                ${source && source.uri ? `<div class="result-attribution">
                    <img src="https://www.google.com/favicon.ico" width="12" height="12">
                    <a href="${source.uri}" target="_blank" rel="noopener">${source.title || 'Google Maps'}</a>
                </div>` : ''}
            </div>
        `;
        recommendationResultDisplay.appendChild(resultElement);

        // add click to result so that the map will zoom to the location
        resultElement.addEventListener("click", function(){
            mapConfig.map.flyTo([location.lat, location.lng], 16);
            marker.openPopup();
        });
    });
}