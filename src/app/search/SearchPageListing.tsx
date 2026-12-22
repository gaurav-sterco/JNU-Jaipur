import apiFetch from "@/lib/api";
import Link from "next/link";

type SearchItem = {
  title: string;
  type?: string; 
  slug?: string;
  path: string; 
};

type SearchResponse = {
  status: boolean;
  query: string;
  count: number;
  data: SearchItem[];
};

const formatType = (type?: string) =>
  type ? type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "";

export default async function SearchPageListing({
  searchQuery,
}: {
  searchQuery: string;
}) {
  if (!searchQuery) {
    return (
      <section className="search_listing_section">
          <div className="container">
            <h2 className="search-heading">Search</h2>
            <p className="no-results">Enter a search term to get results.</p>
          </div>
        </section>
    );
  }

  const { data, error } = await apiFetch(
    `global-search?q=${encodeURIComponent(searchQuery)}`,
    { cache: "no-store" },
  );

  const response = data as SearchResponse | undefined;
  const results: SearchItem[] = response?.data ?? [];
  const displayQuery = response?.query || searchQuery;
  const total = response?.count ?? results.length;
  const hasError = Boolean(error) || response?.status === false;

  return (
    <section className="search_listing_section">
      <div className="container">
        <h2 className="search-heading font21">
          Search Results for : {displayQuery} ({total})
        </h2>

        {hasError ? (
          <p className="no-results">
            Something went wrong while searching. Please try again.
          </p>
        ) : results.length === 0 ? (
          <p className="no-results">
            No results found for &quot;{displayQuery}&quot;.
          </p>
        ) : (
          <ul className="results-list">
            {results.map((item, idx) => (
              <li
                // path can repeat across results, so include the index
                key={`${item.path}-${idx}`}
                className="result-item"
                data-aos="fade-up"
                data-aos-delay="200"
              >
                <Link href={item.path} className="result_link">
                  <div className="result-content">
                    {item.title && (
                      <h3 className="result-title">{item.title}</h3>
                    )}
                    {item?.slug && (
                      <small>({item.slug})</small>
                    )}
                    {/* {item.type && (
                      <p className="result-description">
                        {formatType(item.type)}
                      </p>
                    )} */}
                  </div>
                  <div className="result-arrow">
                    <figure>
                      <img
                        alt="see more icon"
                        loading="lazy"
                        decoding="async"
                        src="/images/icons/nav-arrow-next.svg"
                      />
                    </figure>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
