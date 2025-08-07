document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('modal-overlay');
    const modalBody = document.getElementById('modal-body');

    window.openStreamModal = async (gameName) => {
        //Clear previous content and show loading state
        modalBody.innerHTML = '<p>Loading stream...</p>';
        
        
        //Display the modal
        modal.style.display = 'flex';

        //Fetch the Twitch stream for the game
        const response = await fetch(`/api/stream/${encodeURIComponent(gameName)}`);
        
        const stream = await response.json();
        
        if (stream && stream.user_name) {
            //Populate the modal with stream details
            modalBody.innerHTML = `
              <div class="game-details">
                <h2>Top Live Stream for the game -${gameName}</h2>
                <h3>${stream.title} </h3>
                <iframe
                  src="https://player.twitch.tv/?channel=${stream.user_name}&parent=${window.location.hostname}&muted=true"
                  height="480"
                  width="100%">
                </iframe>
              </div>`;
        } else {
            //No live stream found
            modalBody.innerHTML = `<div class="game-details"><h2>${gameName}</h2><p>No live stream</p></div>`;
        }
    };

    window.closeStreamModal = () => {
        modal.style.display = 'none';
        modalBody.innerHTML = '';
    };
    modal.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeStreamModal();
        }
    });
});