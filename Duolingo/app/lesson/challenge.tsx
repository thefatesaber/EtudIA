import { cn } from "@/lib/utils";

import { Card } from "./card";

type ChallengeOption = {
  id: number | string;
  text: string;
  correct: boolean;
  imageSrc?: string | null;
  audioSrc?: string | null;
};

type Props = {
  options: ChallengeOption[];
  onSelect: (id: number | string) => void;
  status: "correct" | "wrong" | "none";
  selectedOption?: number | string;
  disabled?: boolean;
  type: "SELECT" | "ASSIST";
};

export const Challenge = ({
  options,
  onSelect,
  status,
  selectedOption,
  disabled,
  type,
}: Props) => {
  return (
    <div className={cn(
      "grid gap-2",
      type === "ASSIST" && "grid-cols-1",
      type === "SELECT" && "grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(0,1fr))]"
    )}>
      {options.map((option, i) => (
        <Card
          key={option.id}
          id={option.id}
          text={option.text}
          imageSrc={option.imageSrc}
          shortcut={`${i + 1}`}
          selected={selectedOption === option.id}
          onClick={() => onSelect(option.id)}
          status={status}
          audioSrc={option.audioSrc}
          disabled={disabled}
          type={type}
        />
      ))}
    </div>
  );
};
