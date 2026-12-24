import SearchBar from './SearchBar'

/**
 * FilterSidebar: vertical layout of SearchBar for the search results page.
 * Reuses SearchBar's state/URL logic with a different visual arrangement.
 */
export default function FilterSidebar() {
  return (
    <aside className="rounded-lg border border-border bg-card p-5">
      <h3 className="mb-4 text-sm font-semibold text-foreground">Filters</h3>
      <SearchBar variant="sidebar" />
    </aside>
  )
}
