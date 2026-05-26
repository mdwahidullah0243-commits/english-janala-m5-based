function createElements(arr) {
    const synonymElements = arr.map(element => `<span class="btn">${element}</span>`);
    return synonymElements.join(' ');
}

function pronounceWord(word) {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-EN"; // English
    window.speechSynthesis.speak(utterance);
}

const manageSpinner = (status) => {
    if (status) {
        document.getElementById('spinner').classList.remove('hidden');
        document.getElementById('word-container').classList.add('hidden');
    } else {
        document.getElementById('spinner').classList.add('hidden');
        document.getElementById('word-container').classList.remove('hidden');
    }
}

const loadLessons = () => {
    const url = 'https://openapi.programming-hero.com/api/levels/all';

    fetch(url)
        .then(res => res.json())
        .then(json => displayLessons(json.data));
}

const loadLevelWord = (level) => {
    manageSpinner(true);

    const url = `https://openapi.programming-hero.com/api/level/${level}`;

    fetch(url)
        .then(res => res.json())
        .then(lesson => {
            removeActive();

            const clickedBtn = document.getElementById(`lesson-btn-${level}`);
            clickedBtn.classList.add('btn-active');

            displayLevel(lesson.data)
        });

    // manageSpinner(false);
}

const removeActive = () => {
    const lessonBtn = document.querySelectorAll('.lesson-btn');
    lessonBtn.forEach(lesson => {
        lesson.classList.remove('btn-active');
    })
}

const loadWordDetails = async (id) => {
    const url = `https://openapi.programming-hero.com/api/word/${id}`;
    const res = await fetch(url);
    const details = await res.json();
    displayWordDetails(details.data);
}


const displayWordDetails = (word) => {
    console.log(word);
    const detailsWord = document.getElementById('details-word');
    detailsWord.innerHTML = `
        <h2 class="text-3xl font-semibold">
            ${word.word} (<i class="fa-solid fa-microphone-lines"></i> :${word.pronunciation})
        </h2>

        <div>
            <h3 class="text-xl font-semibold">Meaning</h3>
            <p class="mt-2 font-siliguri text-lg font-medium">${word.meaning}</p>
        </div>

        <div>
            <h3 class="text-xl font-semibold">Example</h3>
            <p class="mt-2 text-[#414141c2] font-medium">
                ${word.sentence}
            </p>
        </div>

        <div>
            <h3 class="mb-2 text-xl font-semibold">সমার্থক শব্দ গুলো</h3>
            <div id="synonyms-container" class="space-x-4">${createElements(word.synonyms)}</div>
        </div>

        <button class="btn btn-primary">Completed Learning</button>
    `;


    document.getElementById('word-modal').showModal()
}

const displayLevel = (words) => {
    const wordContainer = document.getElementById('word-container');
    wordContainer.innerHTML = '';

    if (words.length === 0) {
        wordContainer.innerHTML = `
            <div class="flex flex-col items-center col-span-full font-siliguri p-15 space-y-5">
                <img src="./assets/alert-error.png">
                <p class="text-[#79716B] font-normal text-xl">
                    এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি। 
                </p>
                <h2 class="text-[#292524] text-4xl font-medium">
                    অনুগ্রহ করে, নেক্সট Lesson এ যান।
                </h2>
            </div>
        `;

        manageSpinner(false);

        return;
    }

    const wordCardContainer = document.createElement('div');
    wordCardContainer.className = 'grid sm:grid-cols-2 lg:grid-cols-3 gap-5'

    for (const word of words) {
        const div = document.createElement('div');
        div.innerHTML = `
            <div class="bg-white p-8 text-center space-y-3 rounded-xl">
                <h2 class="font-inter text-2xl font-bold">${word.word ? word.word : 'কোনো শব্দ পাওয়া যায়নি'}</h2>
                <p class="font-medium text-lg">Meaning / Pronunciation</p>
                <p class="text-[#18181B] font-siliguri text-2xl font-semibold">${word.meaning ? word.meaning : 'অর্থ পাওয়া যায়নি'} / ${word.pronunciation ? word.pronunciation : 'Missing'}</p>

                <div class="flex justify-between items-center">
                    <button onclick="loadWordDetails(${word.id})" class="btn hover:bg-[#1A91FF80]"><i class="fa-solid fa-circle-info"></i></button>
                    <button onclick="pronounceWord('${word.word}')" class="btn hover:bg-[#1A91FF80]"><i class="fa-solid fa-volume-high"></i></button>
                </div>
            </div>
        `;

        wordCardContainer.appendChild(div);
        wordContainer.appendChild(wordCardContainer);
    }

    manageSpinner(false);
}

const displayLessons = (lessons) => {
    // 1. get the level container and empty
    const levelContainer = document.getElementById('level-container');
    levelContainer.innerHTML = '';

    // 2. get into every lesson
    for (const lesson of lessons) {
        // 3. create a button div
        const btnDiv = document.createElement('div');
        btnDiv.innerHTML = `
            <button id="lesson-btn-${lesson.level_no}" onclick='loadLevelWord(${lesson.level_no})' class="btn btn-outline btn-primary text-base font-semibold lesson-btn">
                <i class="fa-solid fa-book-open"></i> Lesson-${lesson.level_no}
            </button>
        `;

        // 4. append into level container
        levelContainer.appendChild(btnDiv);
    }
}

loadLessons();


document.getElementById('btn-search').addEventListener('click', function () {
    manageSpinner(true);

    removeActive()

    const input = document.getElementById('input-search');
    const searchValue = input.value.trim().toLowerCase();

    const url = 'https://openapi.programming-hero.com/api/words/all';

    fetch(url)
        .then(res => res.json())
        .then(data => {
            const allWords = data.data;
            console.log(allWords);
            const filterWords = allWords.filter(word => word.word.toLowerCase().includes(searchValue));
            displayLevel(filterWords);
        })
})