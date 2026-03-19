import { Card, CardContent, CardHeader, CardTitle } from "../../../../ui/card";
import { Link } from "react-router-dom";

interface SpecialtyCardProps {
  title: string;
  description: string;
  slug: string;
  icon?: React.ReactNode;
  onClick?: (title: string) => void;
}

export function SpecialtyCard({ title, description, slug, icon, onClick }: SpecialtyCardProps) {
  const content = (
    <Card
      id={`card-${slug}`}
      className="h-full hover:shadow-lg transition-all duration-300 hover:scale-105 cursor-pointer border-medical-light bg-card hover:bg-medical-light/50"
    >
      <CardHeader className="text-center pb-3">
        {icon && (
          <div className="mx-auto mb-2 w-12 h-12 flex items-center justify-center bg-primary/10 rounded-full">
            {icon}
          </div>
        )}
        <CardTitle className="text-lg font-semibold text-card-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-sm text-muted-foreground text-center">
          {description}
        </p>
      </CardContent>
    </Card>
  );

  if (onClick) {
    return (
      <div onClick={() => onClick(title)}>
        {content}
      </div>
    );
  }

  return (
    <Link to={`/specialty/${slug}`}>
      {content}
    </Link>
  );
}