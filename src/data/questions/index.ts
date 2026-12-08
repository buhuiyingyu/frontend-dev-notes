import { cssQuestions } from './css'
import { reactQuestions } from './react'
import { vueQuestions } from './vue'
import { viteQuestions } from './vite'
import { webpackQuestions } from './webpack'
import { aiQuestions } from './ai'
import reviewed from '../reviewed/questions.json'
import additions from '../reviewed/additions.json'
import { categories, type Question } from '../types'

const allQuestions: Question[] = [...cssQuestions, ...reactQuestions, ...vueQuestions, ...viteQuestions, ...webpackQuestions, ...aiQuestions, ...reviewed as Question[], ...additions as Question[]]
export const questions = categories.flatMap(category => allQuestions.filter(question => question.category === category.id))
export { categories } from '../types'
export type { CategoryId, Question } from '../types'
