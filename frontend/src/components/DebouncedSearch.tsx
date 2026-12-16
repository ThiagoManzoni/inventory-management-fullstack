import { useDebounce } from "../hook/useDebounce";
import { useState } from "react";
export const DebouncedSearch = () => {
    
    const [search , setSearch] = useState("");
    const debouncedSearch = useDebounce(search , 500)
  
    return (
    <div>
        <input type="text" placeholder="Search products" value={search} onChange={(event) => setSearch(event.target.value)} />
   
        <p>Current Search: {search || "Empty"}</p>

        <p>Debounced Search: {debouncedSearch || "Empty"}</p>
    </div>
  );
};