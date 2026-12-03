// logic file

import { categories } from "./categories.js";
//import { extraCategories } from "./extraCategories.js";

const allCategories = [...categories, ...extraCategories];
const ITEMS_PER_PUZZLE = 7;

// seeding: need a repetable number rather than a completely random number so that players playing on the same day get the same puzzle

function getDailySeed(date = new Date()) {
    // use UTC to avoid timezone issues
    return date.getUTCFullYear() * 10000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
}

// TODO: mulberry32(seed) should return a function that gives a
// number in [0, 1) each time it's called, like Math.random() but repeatable.
function mulberry32(seed) {
}

// shuffle

// TODO: Fisher-Yates, but take the random function as a parameter
// instead of calling Math.random() directly. Don't mutate the original array.
function shuffle(array, random) {
}

// selecting the days category 

function pickCategory(seed) {
    // TODO: choose a category from allCategories using the seed
}

// select items from chosen category 

function pickItems(category, random) {
    // TODO: shuffle category.items and take ITEMS_PER_PUZZLE.
    // Think about what to do if two items have the same sort value.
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
// console.log(getDailyPuzzle(new Date("2026-12-03")));
// running twice should give the same result