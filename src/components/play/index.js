import React from 'react';
import BoatGame from './BoatGame.jsx';
import { ENDS, STARTS } from './soundRounds.js';
import FeelGame from './FeelGame.jsx';
import MorningGame from './MorningGame.jsx';
import NestGame from './NestGame.jsx';
import RunGame from './RunGame.jsx';
import TidyGame from './TidyGame.jsx';
import TrainGame from './TrainGame.jsx';
import TurnGame from './TurnGame.jsx';

const Boat = (props) => React.createElement(BoatGame, { ...props, items: STARTS });
const BoatEnd = (props) => React.createElement(BoatGame, { ...props, items: ENDS, end: true });

export const PLAY = { boat: Boat, boatEnd: BoatEnd, train: TrainGame, nest: NestGame, feel: FeelGame, turns: TurnGame, morning: MorningGame, tidy: TidyGame, run: RunGame };
