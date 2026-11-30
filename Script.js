
// 1.  YOUTUBE API CONFIGURATION

const API_KEY = ""

const API_URL = "https://www.googleapis.com/youtube/v3/search";


// 2. HTML ELEMENTS

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

const videoContainer = document.getElementById("videoContainer");

const loading = document.getElementById("loading");

const errorMessage = document.getElementById("errorMessage");

const resultCount = document.getElementById("resultCount");

const sectionTitle = document.getElementById("sectionTitle");

const loadMore = document.getElementById("loadMore");

const videoModal = document.getElementById("videoModal");

const videoPlayer = document.getElementById("videoPlayer");

const playerTitle = document.getElementById("playerTitle");

const playerChannel = document.getElementById("playerChannel");

const closeModal = document.getElementById("closeModal");


// 3. WEBSITE VARIABLES

let currentQuery = "anime";
let nextPageToken = "";
let totalVideos = 0;
let isLoading = false;


// 4. SEARCH YOUTUBE API

async function searchAnime(query, loadNextPage = false) {
    if (isLoading) return;

    if (!API_KEY || API_KEY === "YOUR_YOUTUBE_API_KEY") {
        errorMessage.textContent = "Please add your YouTube API key";
        return;
    }

    isLoading = true;

    loading.style.display = "block";
    errorMessage.textContent = "";
    loadMore.disabled = true;

    if (!loadNextPage) {
        currentQuery = query;
        nextPageToken = "";
        totalVideos = 0;

        videoContainer.replaceChildren();
        sectionTitle.textContent = `Anime: ${query}`;
    }

    try {

        const params = new URLSearchParams({

            part: "snippet",

            q: query,

            type: "video",

            maxResults: "12",

            videoEmbeddable: "true",

            safeSearch: "strict",

            key: API_KEY

        });

        // Load additional results when requested
        if (loadNextPage && nextPageToken) {
            params.set("pageToken", nextPageToken);
        }

        const response = await fetch(`${API_URL}?${params.toString()}`);

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error?.message || "YouTube API request failed."
            );
        }

        const videos = data.items || [];

        nextPageToken = data.nextPageToken || "";

        totalVideos += videos.length;

        displayVideos(videos);

        resultCount.textContent = `${totalVideos} videos loaded`;
        loadMore.style.display = nextPageToken ? "block" : "none";

        if (videos.length === 0 && ! loadNextPage) {
            errorMessage.textContent = "Not found. Try another search.";
        }

    }
    catch (error) {

        errorMessage.textContent = "Unable to load videos: " + error.message;

        console.error(error);

    } finally {

        loading.style.display = "none";
        loadMore.disabled = false;
        isLoading = false;

    }
}

// 5. DIAPLAY VIDEO CARDS

function displayVideos(videos) {

    videos.forEach(video =>{

        const videoId = video.id?.videoId;
        const snippet = video.snippet;

        if (!videoId || !snippet) return;

        const thumbnail = snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url;

        const card = document.createElement("article");
        card.className = "video-card";

        const imageBox = document.createElement("div");
        imageBox.className = "thumbnail";

        const image = document.createElement("img");
        image.src = thumbnail;
        image.alt = snippet.title;
        image.loading = "lazy";

        const playIcon = document.createElement("div");
        playIcon.className = "play-icon";
        playIcon.textContent = "";

        imageBox.append(image, playIcon);

        const info = document.createElement("div");
        info.className = "video-info";

        const title = document.createElement("h3");
        title.textContent = snippet.title;

        const channel = document.createElement("p");
        channel.textContent = snippet.channelTitle;

        info.append(title, channel);
        card.append(imageBox, info);

        card.addEventListener("click", () => {
            openVideo(
                videoId,
                snippet.title,
                snippet.channelTitle
            );
        });


        videoContainer.appendChild(card);

    });

}


// 6.SEARCH BUTTON

searchForm.addEventListener("submit", event => {

    event.preventDefault();

    const query = searchInput.value.trim();

    if (!query) return;

    searchAnime(query);

});


// 7. CATEGORY BUTTONS

document.querySelectorAll(".category").forEach(button => {

    button.addEventListener("click", () => {


        document.querySelectorAll(".category")
        .forEach(btn => btn.classList.remove("active"));

        button.classList.add("active");


        searchAnime(button.dataset.query);

    });

});

document.querySelectorAll(".content-link[data-query]").forEach(link => {
    link.addEventListener("click", event => {
        if (!API_KEY) return;

        event.preventDefault();
        searchInput.value = link.dataset.query;
        searchAnime(link.dataset.query);
        document.querySelectorAll(".category").forEach(button => button.classList.remove("active"));
        videoContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    });
});


// 8. SIDEBAR NAVIGATION

document.querySelectorAll(".sidebar a[data-query], .sidebar a[data-page], .logo[data-page]").forEach(link => {

    link.addEventListener("click", event => {

        event.preventDefault();

        const query = link.dataset.query;
        const page = link.dataset.page;


        document.querySelectorAll(".sidebar .active").forEach(item => item.classList.remove("active"));

        if (link.closest(".sidebar")) link.classList.add("active");

        if (query) {

            searchInput.value = query;
            searchAnime(query);
        }
        else if (page === "home") {

            searchInput.value = "";
            searchAnime("anime");

        }
        else if (page === "about") {

            sectionTitle.textContent = "About AniWeb";

            videoContainer.replaceChildren();

            const message = document.createElement("p");
            message.className = "message";
            message.textContent = "AniWeb is an anime-focused video discovery platform that brings users the joy off anime.";

            videoContainer.appendChild(message);

            resultCount.textContent = "";
            loadMore.style.display = "none";
        }

    });

});


// 9. OPEN VIDEO PLLAYER

function openVideo(videoId, title, channel) {

    videoPlayer.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1`;

    playerTitle.textContent = title;
    playerChannel.textContent = "Channel: " + channel;

    videoModal.classList.add("show");

}

closeModal.addEventListener("click", () => {
    videoModal.classList.remove("show");
    videoPlayer.src = "";
});

videoModal.addEventListener("click", event => {
    if (event.target === videoModal) {
        videoModal.classList.remove("show");
        videoPlayer.src = "";
    }
});


// 11. LOAD MORE VIDEOS

loadMore.addEventListener("click", () => {

    if (nextPageToken) {
        searchAnime(currentQuery, true);
    }

});


// 12. LIGHT AND DARK MODE

const themeButton = document.getElementById("themeToggle");

const THEME_KEY = "aniweb-theme";

function applyTheme(theme) {


    document.documentElement.setAttribute("data-theme", theme);

    localStorage.setItem(THEME_KEY, theme);

    themeButton.innerHTML = theme === "dark"
        ? '<i class="fa-solid fa-sun" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-moon" aria-hidden="true"></i>';

    themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");

}


// Restore saved theme
const savedTheme = localStorage.getItem(THEME_KEY) || "dark";

applyTheme(savedTheme);

// Change theme
themeButton.addEventListener("click", () => {

    const currentTheme = document.documentElement.getAttribute("data-theme");

    applyTheme(currentTheme === "dark" ? "light" : "dark");

});

const sidebarToggle = document.getElementById("sidebarToggle");
const layout = document.querySelector(".layout");

sidebarToggle.addEventListener("click", () => {
    const collapsed = layout.classList.toggle("sidebar-collapsed");
    sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
});


// 13. LOAD ANIME WHEN WEBSITE OPENS

searchAnime("anime")