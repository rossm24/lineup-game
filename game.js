// logic file

import { categories } from "./categories.js";
//import { extraCategories } from "./extraCategories.js";

const allCategories = [...categories/*, ...extraCategories*/];
const ITEMS_PER_PUZZLE = 7;

// seeding: need a repetable number rather than a completely random number so that players playing on the same day get the same puzzle

function getDailySeed(date = new Date()) {
    // use UTC to avoid timezone issues
    return date.getUTCFullYear() * 10000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
}

// mulberry32(seed) should return a function that gives a number in [0, 1) each time it's called
// version of mulberry32 from https://github.com/cprosche/mulberry32.git
function mulberry32(seed) {
    let a = seed;
    return function() {
        a |= 0;
        a = a + 0x6D2B79F5 | 0;
        let t = Math.imul(a ^ a >>> 15, 1 | a);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

// shuffle

// Fisher-Yates, but take the random function as a parameter
// instead of calling Math.random() directly. Don't mutate the original array.
function shuffle(array, random) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

// selecting the days category 

function pickCategory(seed) {
    const random = mulberry32(seed)
    return allCategories[Math.floor(random() * allCategories.length)];
}

// select items from chosen category 

function pickItems(category, random) {
    const shuffledItems = shuffle(category.items, random);
    return shuffledItems.slice(0, ITEMS_PER_PUZZLE);
}

export function getDailyPuzzle(date = new Date()) {
    const seed = getDailySeed(date);
    const random = mulberry32(seed);
    const category = pickCategory(seed);
    const items = pickItems(category, random);
    return { category, items };
}

// answer checking 

export function getSortValue(item, category) {
    if (category.type === "date") return Date.parse(item.value);
    if (category.type === "age") return -Date.parse(item.value); // latest birth = youngest = first
    return item.value;
}

export function getAge(isoBirthDate, today = new Date()) {
    const b = new Date(isoBirthDate);
    const age = today.getFullYear() - b.getFullYear();
    const hadBirthday =
        today.getMonth() > b.getMonth() ||
        (today.getMonth() === b.getMonth() && today.getDate() >= b.getDate());
    return hadBirthday ? age : age - 1;
}

export function formatValue(item, category) {
    if (category.type === "date") return new Date(item.value).getFullYear().toString();
    if (category.type === "age") return `${getAge(item.value)} years old`;
    return `${item.value.toLocaleString()} ${category.unit || ""}`.trim();
}

// TODO: checkOrder(playerOrder, category) -> compare against items sorted by getSortValue

// test while building (run with `node game.js` and "type": "module" in package.json):
console.log(getDailyPuzzle(new Date("2026-12-07")));
// running twice should give the same result