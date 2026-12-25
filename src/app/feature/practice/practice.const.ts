import { Rank } from '@wawjs/edu-practice';

/** A learner starts at 1000; questions are rated 1200, 1500 and 1800 by level. */
export const RANKS: Rank[] = [
	{ name: 'Beginner', nameUa: 'Новачок', from: 0 },
	{ name: 'Reader', nameUa: 'Читач', from: 1100 },
	{ name: 'Proofreader', nameUa: 'Коректор', from: 1250 },
	{ name: 'Editor', nameUa: 'Редактор', from: 1450 },
	{ name: 'Linguist', nameUa: 'Мовознавець', from: 1650 },
	{ name: 'Master of the word', nameUa: 'Майстер слова', from: 1850 },
];
