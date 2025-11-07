interface AchievementShareTemplateProps {
  title: string;
  description: string;
  emoji: string;
  category: string;
}

export function AchievementShareTemplate({
  title,
  description,
  emoji,
  category
}: AchievementShareTemplateProps) {
  return (
    <>
      <div className="text-center mb-6">
        <div className="text-7xl mb-4">{emoji}</div>
        <h1 className="text-3xl font-bold text-foreground mb-2">{title}</h1>
        <p className="text-lg text-muted-foreground mb-4">{description}</p>
        <div className="inline-block px-4 py-2 gradient-mint rounded-full">
          <span className="text-sm font-semibold text-foreground capitalize">
            {category} Achievement
          </span>
        </div>
      </div>

      <div className="absolute bottom-4 left-0 right-0 text-center">
        <p className="text-sm text-muted-foreground">
          Unlocked on <span className="font-bold">unposted</span>
        </p>
      </div>
    </>
  );
}