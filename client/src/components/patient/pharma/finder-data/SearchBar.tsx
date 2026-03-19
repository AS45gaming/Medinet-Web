import { useState } from "react";
import { Search, X } from "lucide-react";
import { Input } from "../../../../ui/input";
import { Button } from "../../../../ui/button";

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export const SearchBar = ({ onSearch }: SearchBarProps) => {
  const [query, setQuery] = useState("");

  const handleSearch = (value: string) => {
    setQuery(value);
    onSearch(value);
  };

  const clearSearch = () => {
    setQuery("");
    onSearch("");
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search for medicines (e.g., Paracetamol, Ibuprofen...)"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-12 pr-12 h-14 text-lg border-2 border-border/50 focus:border-primary/50 rounded-xl bg-white/70 backdrop-blur-sm shadow-lg"
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearSearch}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:bg-muted/50"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};