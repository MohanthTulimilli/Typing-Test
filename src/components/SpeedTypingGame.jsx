import React, { useState, useEffect, useRef } from 'react';
import './SpeedTypingGame.css';
import TypingArea from './TypingArea.jsx';

const SpeedTypingGame = () => {
  const paragraphs = [
    `A plant is one of the most important living things that 
    develop on the earth and is made up of stems, leaves, 
    roots, and so on. Parts of Plants: The part of the plant
    that developed beneath the soil is referred to as root 
    and the part that grows outside of the soil is known as shoot.
    The shoot consists of stems, branches, leaves, fruits, 
    and flowers. Plants are made up of six main parts: roots, stems,
    leaves, flowers, fruits, and seeds.`,

    `The root is the part of the plant that grows in the soil. 
    The primary root emerges from the embryo. Its primary
    function is to provide the plant stability in the earth
    and make other mineral salts from the earth available to the plant
    for various metabolic processes. There are three types of roots: 
    Tap Root, Adventitious Roots, and Lateral Root. The roots arise from 
    the parts of the plant and not from the rhizomes roots.`,

    `Stem is the posterior part that remains above the ground 
    and grows negatively geotropic. Internodes and nodes are 
    found on the stem. Branch, bud, leaf, petiole, flower, and
    inflorescence on a node are all those parts of the plant 
    that remain above the ground and undergo negative subsoil 
    development. The trees have brown bark and the young and
    newly developed stems are green. The roots arise from the 
    parts of plant and not from the rhizomes roots.`,

    `It is the blossom of a plant. A flower is the part of a plant 
    that produces seeds, which eventually become other flowers. They 
    are the reproductive system of a plant. Most flowers consist of 
    04 main parts: sepals, petals, stamens, and carpels.
    The female portion of the flower is the carpels. The majority 
    of flowers are hermaphrodites, meaning they have both male 
    and female components. Others may consist of one of two parts 
    and may be male or female.`,

    `An aunt is a bassoon from the right perspective. 
    As far as we can estimate, some posit the melic myanmar to 
    be less than kutcha. One cannot separate foods from blowzy bows.
    The scampish closet reveals itself as a sclerous llama to 
    those who look. A hip is the skirt of a peak. Some hempy laundries 
    are thought of simply as orchids. A gum is a trumpet from 
    the right perspective. A freebie flight is a wrench of the mind. 
    Some posit the croupy.`
];


  const inputRef = useRef(null);
  const maxTime = 60;

  const [typingText, setTypingText] = useState([]);
  const [charIndex, setCharIndex] = useState(0);
  const [inpFieldValue, setInpFieldValue] = useState('');
  const [timeLeft, setTimeLeft] = useState(maxTime);
  const [mistakes, setMistakes] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [WPM, setWPM] = useState(0);
  const [CPM, setCPM] = useState(0);

  // loadParagraph generates spans and sets focus
  const loadParagraph = () => {
    const ranIndex = Math.floor(Math.random() * paragraphs.length);
    const content = Array.from(paragraphs[ranIndex]).map((letter, index) => (
      <span
        key={index}
        className={`char ${index === 0 ? 'active' : ''}`}
        style={{ color: letter !== ' ' ? 'black' : 'transparent' }}
        data-char={letter === ' ' ? '_' : letter}
      >
        {letter === ' ' ? '_' : letter}
      </span>
    ));
    setTypingText(content);
    setInpFieldValue('');
    setCharIndex(0);
    setMistakes(0);
    setIsTyping(false);
    setTimeLeft(maxTime);

    // Focus input via ref
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  // Focus on keydown anywhere (pure React way)
  useEffect(() => {
    const handler = () => inputRef.current?.focus();
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  // Initial load only
  useEffect(() => {
    loadParagraph();
    // eslint-disable-next-line
  }, []);

  // Timer logic
  useEffect(() => {
    let interval;
    if (isTyping && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsTyping(false);
    }
    return () => clearInterval(interval);
  }, [isTyping, timeLeft]);

  // WPM/CPM calculation
  useEffect(() => {
    const elapsed = maxTime - timeLeft;
    let cpm = elapsed > 0 ? Math.max(0, (charIndex - mistakes) * (60 / elapsed)) : 0;
    let wpm = elapsed > 0 ? Math.max(0, Math.round(((charIndex - mistakes) / 5) / elapsed * 60)) : 0;
    setCPM(parseInt(cpm, 10) || 0);
    setWPM(wpm || 0);
    // eslint-disable-next-line
  }, [charIndex, mistakes, timeLeft]);

  // On input change
  const initTyping = (event) => {
    let val = event.target.value;
    let idx = charIndex;
    const spans = Array.from(document.querySelectorAll('.char'));
    const nextChar = spans[idx];
    if (!isTyping && timeLeft > 0) setIsTyping(true);

    if (timeLeft > 0 && idx < spans.length) {
      let expected = nextChar?.getAttribute('data-char');
      let typed = val[val.length - 1];

      // Remove 'active' from current and add to next
      if (expected && typed) {
        // Set class based on correctness
        if (typed === expected) {
          nextChar.classList.add('correct');
        } else {
          nextChar.classList.add('wrong');
          setMistakes((m) => m + 1);
        }
        nextChar.classList.remove('active');
        if (spans[idx + 1]) spans[idx + 1].classList.add('active');
        setCharIndex(idx + 1);
      }
      setInpFieldValue(val);
    }
  };

  // Handle backspace
  const handleKeyDown = (event) => {
    if (event.key === 'Backspace' && charIndex > 0 && timeLeft > 0) {
      const spans = Array.from(document.querySelectorAll('.char'));
      spans[charIndex]?.classList.remove('active');
      spans[charIndex - 1]?.classList.add('active');
      if (spans[charIndex - 1]?.classList.contains('wrong')) {
        spans[charIndex - 1].classList.remove('wrong');
        setMistakes((m) => Math.max(0, m - 1));
      }
      if (spans[charIndex - 1]?.classList.contains('correct')) {
        spans[charIndex - 1].classList.remove('correct');
      }
      setCharIndex(charIndex - 1);
      setInpFieldValue(inpFieldValue.slice(0, -1));
    }
  };

  // Reset the game
  const resetGame = () => {
    setIsTyping(false);
    setTimeLeft(maxTime);
    setCharIndex(0);
    setMistakes(0);
    setInpFieldValue('');
    setCPM(0);
    setWPM(0);
    loadParagraph();
  };

  return (
    <div className="container">
      <input
        ref={inputRef}
        type="text"
        className="input-field"
        value={inpFieldValue}
        onChange={initTyping}
        onKeyDown={handleKeyDown}
        autoFocus
      />
      <TypingArea
        typingText={typingText}
        inpFieldValue={inpFieldValue}
        timeLeft={timeLeft}
        mistakes={mistakes}
        WPM={WPM}
        CPM={CPM}
        resetGame={resetGame}
      />
    </div>
  );
};

export default SpeedTypingGame;
