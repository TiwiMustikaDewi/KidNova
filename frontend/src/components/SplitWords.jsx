import React from 'react';

export default function SplitWords({
  text,
  as: Tag = 'span',
  className = '',
  htmlFor,
  reveal = 'scroll',
  ...rest
}) {
  const words = text.trim().split(/\s+/);

  return (
    <Tag
      className={className}
      htmlFor={htmlFor}
      data-split-reveal={reveal}
      aria-label={text}
      {...rest}
    >
      {words.map((word, index) => (
        <React.Fragment key={`${word}-${index}`}>
          <span className="split-word-mask" aria-hidden="true">
            <span className="split-word-inner">{word}</span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}
