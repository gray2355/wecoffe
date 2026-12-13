import { Coffee, CupSoda, Croissant, Tags } from 'lucide-react';

import { CATEGORIES, normalizeCategory } from '../../utils/menuHelpers';

const CATEGORY_ICONS = {
  semua: Coffee,
  coffee: Coffee,
  noncoffee: CupSoda,
  snack: Croissant,
};

export default function CategoryFilter({
  categories = CATEGORIES,
  selectedCategory,
  onSelectCategory,
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {categories.map((category) => {
        const Icon = CATEGORY_ICONS[normalizeCategory(category)] || Tags;

        const isActive = selectedCategory === category;

        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelectCategory(category)}
            aria-pressed={isActive}
            className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-[#684326] text-white'
                : 'bg-[#f3eadd] text-[#684326] hover:bg-[#e9d9c5]'
            }`}
          >
            <Icon size={16} />
            {category}
          </button>
        );
      })}
    </div>
  );
}
