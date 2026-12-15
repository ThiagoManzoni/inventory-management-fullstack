import { useRef, useState } from "react";
import { Button } from "./Button";
export const InteractionTracker = () => {

    const [totalInteraction , setTotalInteraction] = useState<number | null>(null)
    const interactionRef = useRef<number>(0);

    const addInteractionTraker = () => {
        interactionRef.current += 1
    }

     const resetInteractionTraker = () => {
        interactionRef.current = 0
        setTotalInteraction(null)
    }

    const showInteractionTraker = () => {
        setTotalInteraction(interactionRef?.current)
    }
  return (
    <div>
        <Button label="Register Interaction" onClick={addInteractionTraker}></Button>

        <Button label="Show Total" onClick={showInteractionTraker}></Button>

        <Button label="Reset Interactions" onClick={resetInteractionTraker}></Button>

        <p>{totalInteraction ?? "Not checked yet"}</p>
    </div>
  );
};