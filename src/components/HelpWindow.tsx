import { useMemo, useState } from "react";
import { helpTopics } from "../data/helpTopics";
import { FloatingWindow } from "./FloatingWindow";

export function HelpWindow({ onClose }: { onClose: () => void }) {
  const [selected, setSelected] = useState("Select or create patient");
  const grouped = useMemo(() => {
    return helpTopics.reduce<Record<string, typeof helpTopics>>((groups, topic) => {
      groups[topic.group] = groups[topic.group] ?? [];
      groups[topic.group].push(topic);
      return groups;
    }, {});
  }, []);
  const topic = helpTopics.find((item) => item.title === selected) ?? helpTopics[0];

  return (
    <FloatingWindow title="Help" onClose={onClose} wide>
      <div className="help-layout">
        <aside className="help-nav">
          {Object.entries(grouped).map(([group, topics]) => (
            <div key={group}>
              <h3>{group}</h3>
              {topics.map((item) => (
                <button className={item.title === selected ? "selected" : ""} key={item.title} onClick={() => setSelected(item.title)}>
                  {item.title}
                </button>
              ))}
            </div>
          ))}
        </aside>
        <article className="help-content">
          <h2>Help &gt; {topic.title}</h2>
          <ul>
            {topic.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </article>
      </div>
    </FloatingWindow>
  );
}
