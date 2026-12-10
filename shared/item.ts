export type Item = {
  id: string
  name: string
  category: Category
  purchased: boolean
}

export const categories = ['produce', 'pantry', 'household', 'other'] as const
export type Category = (typeof categories)[number]
