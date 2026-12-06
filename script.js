
const photos = [
    'img/1.jpg',
    'img/2.jpg',
    'img/3.jpg',
    'img/4.jpg',
    'img/5.webp',
    'img/6.webp',
    'img/7.webp',
    'img/8.jpg',
    'img/9.png',
];


const fixed = {
    'Fur pillows are hard to actually sleep on.': 'img/1.jpg',
    };



const tweet = document.querySelector('#tweet');
const text = document.querySelector('#text');
const photo = document.querySelector('#photo');

const quotes = []; 
let index = -1;   
let busy = false;  



async function getQuote() {
    const response = await fetch('https://api.kanye.rest/');
    const data = await response.json();
    return data.quote;
}


async function getNewQuote() {
    const last = quotes.length ? quotes[quotes.length - 1].text : '';
    let quote = await getQuote();

    while (quote === last) {
        quote = await getQuote();
    }

    
    let image = fixed[quote.trim()];
    if (!image && photos.length) {
        const lastPhoto = quotes.length ? quotes[quotes.length - 1].photo : '';
        do {
            image = photos[Math.floor(Math.random() * photos.length)];
        } while (image === lastPhoto && photos.length > 1); // not the same photo twice in a row
    }

    return { text: quote, photo: image || '' };
}



function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


function loadImage(src) {
    return new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}


async function show(item, direction) {
    const leave = direction === 1 ? 'above' : 'below';
    const enter = direction === 1 ? 'below' : 'above';

    
    tweet.classList.add(leave);
    await wait(300);


    text.textContent = item.text;
    photo.innerHTML = '';
    if (item.photo) {
        const img = await loadImage(item.photo);
        if (img) photo.appendChild(img);
    }

    
    tweet.classList.remove(leave);
    tweet.classList.add(enter);
    tweet.offsetHeight; 
    tweet.style.transition = '';
    tweet.classList.remove(enter);

    await wait(450);
}

async function next() {
    if (busy) return;
    busy = true;

    try {
        if (index < quotes.length - 1) {
            index++; 
        } else {
            quotes.push(await getNewQuote());
            index++;
        }
        await show(quotes[index], 1);
    } catch (error) {
        console.log(error); 
    }

    busy = false;
}

async function previous() {
    if (busy || index <= 0) return;
    busy = true;

    index--;
    await show(quotes[index], -1);

    busy = false;
}



window.addEventListener('wheel', event => {
    if (Math.abs(event.deltaY) < 10) return;

    if (event.deltaY > 0) {
        next();
    } else {
        previous();
    }
});




next(); 