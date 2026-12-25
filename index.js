
let API_KEY = 'dcea1fd7b3e65d34387ad6de7ef9cc5e';

let urlTop = `https://api.themoviedb.org/3/movie/top_rated?api_key=${API_KEY}`;
let urlPopular = `https://api.themoviedb.org/3/movie/popular?api_key=${API_KEY}`;
let urlUpComing = `https://api.themoviedb.org/3/movie/upcoming?api_key=${API_KEY}`;

let urls = {
    top_rated: urlTop,
    popular: urlPopular,
    upcoming: urlUpComing
};

const append = document.querySelector(".append");
const buttons = document.querySelectorAll(".btns");
const prev = document.querySelector(".prev");
const next = document.querySelector(".next");
const title = document.querySelector(".title");

const search = document.querySelector("#search");
const min = document.querySelector("#min");
const max = document.querySelector("#max");
const score = document.querySelector("#score");

let category = localStorage.getItem("category") || "top_rated";
let page = Number(localStorage.getItem("page")) || 1;

let movies = [];
let filteredMovies = [];
let totalPages = 1;

async function getMovies() {
    append.innerHTML = "<h2>Loading...</h2>";

    try {
        const response = await fetch(`${urls[category]}&page=${page}`);
        const data = await response.json();

        movies = data.results.map(movie => {
            return {
                name: movie.title,
                year: Number(movie.release_date?.slice(0, 4)) || 0,
                rating: movie.vote_average,
                image: movie.poster_path,
                date: movie.release_date
            };
        });

        totalPages = data.total_pages;

        renderMovies();

    } catch (error) {
        append.innerHTML = `<h2>${error.message}</h2>`;
        console.log(error);
    }
}

function renderMovies() {
    append.innerHTML = "";

    const searchValue = search.value.toLowerCase();
    const minValue = min.value === "" ? 0 : Number(min.value);
    const maxValue = max.value === "" ? Infinity : Number(max.value);
    const scoreValue = score.value === "" ? 0 : Number(score.value);

    filteredMovies = movies.filter(movie => {
        return (
            movie.name.toLowerCase().includes(searchValue) &&
            movie.year >= minValue &&
            movie.year <= maxValue &&
            movie.rating >= scoreValue
        );
    });

    for (let movie of filteredMovies) {
        const movieElement = document.createElement("div");
        movieElement.classList.add("movie");

        let fullDate = movie.date
            ? new Date(movie.date + "T00:00:00").toLocaleDateString("en-GB")
            : "N/A";

        movieElement.innerHTML = `
            <img
                src="${movie.image
                    ? "https://image.tmdb.org/t/p/w500" + movie.image
                    : "https://placehold.co/500x750"}"
                alt="${movie.name}"
            >

            <div class="movie-info">
                <h3>${movie.name}</h3>
            </div>

            <span class="rating">${movie.rating.toFixed(1)}</span>

            <span class="date">${fullDate}</span>
        `;

        append.appendChild(movieElement);
    }

    if (filteredMovies.length === 0) {
        append.innerHTML = "<h2>Movie not found!</h2>";
    }

    title.textContent = page;
    prev.disabled = page === 1;
    next.disabled = page >= totalPages;
}

function filterMovies() {
    if (page !== 1) {
        page = 1;
        localStorage.setItem("page", page);
        getMovies();
    } else {
        renderMovies();
    }
}

next.addEventListener("click", () => {
    if (page < totalPages) {
        page++;

        localStorage.setItem("page", page);

        getMovies();
    }
});

prev.addEventListener("click", () => {
    if (page > 1) {
        page--;

        localStorage.setItem("page", page);

        getMovies();
    }
});

search.addEventListener("input", filterMovies);
min.addEventListener("input", filterMovies);
max.addEventListener("input", filterMovies);
score.addEventListener("input", filterMovies);

buttons.forEach(button => {
    button.addEventListener("click", () => {
        category = button.value;
        page = 1;

        localStorage.setItem("category", category);
        localStorage.setItem("page", page);

        getMovies();
    });
});

getMovies();
