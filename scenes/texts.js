import { uiTexts } from '/ui/texts.js'

/**
 * Every text a game shows the player, in one place to read and change them (owner, 2026-11-28): the report before the
 * start, the task, the messages during play, and the words of a won or lost game. A function makes a text with
 * what the game knows at that moment. The UI page `/pages/texts.html` lists them all.
 */
export const texts = {
  /** What the UI of every game may show. */
  shared: uiTexts,
  uprising: {
    report: 'Montenegro, 13 July 1941\n\nThe people of Montenegro rise against the Italian occupiers. You are ordered to destroy the Italian garrison at Grahovo.',
    howToPlay: 'Destroy the enemy mortar. Hold Space to charge, release to fire.',
    secondPlayer: ' Player 2: ↑ ↓ to aim, hold Enter to charge.',
    yourTurn: 'Your turn',
    computerTurn: 'Computer\'s turn',
    playerTurn: player => `Player ${player}'s turn`,
    you: 'You',
    computer: 'Computer',
    player: player => `Player ${player}`,
    roundWon: (round, side, plural) => `Round ${round}: ${side} ${plural ? 'win' : 'wins'}!`,
    matchWon: (side, plural, score) => `${side} ${plural ? 'win' : 'wins'} the match! ${score}`,
  },
  krupanj: {
    report: 'Krupanj, September 1941\n\nInsurgents besiege the German garrison in Krupanj. Young bombers led by Žikica Jovanović Španac attack it at night.',
    intro: 'Bring Žikica Jovanović Španac to the German bunker!',
    victory: 'The enemy bunker has been destroyed!',
    fallen: 'You fell gloriously.',
    timeUp: 'Your time is up.',
  },
  kraljevo: {
    report: 'Kraljevo, October 1941\n\nPartisans and Chetniks besiege the German garrison in Kraljevo. Two captured tanks join the final assault.',
    intro: 'Break through the German defence to the town centre. Protect your comrades at all costs.',
    victory: 'You broke through to the town centre.',
    comradesFallen: 'Your comrades have fallen. The tank cannot take the town alone.',
    tankDestroyed: 'The tank is destroyed. Kraljevo holds.',
  },
  'crveni-krst': {
    report: 'Crveni Krst camp, Niš, 12 February 1942\n\nThe prisoners have planned their breakout. You have overpowered a guard and taken his rifle. Find a way out.',
    intro: 'Find a way out.',
    victory: (killed, enemies) => `You found a way out and kill ${killed} of ${enemies} enemies`,
    defeat: 'You are dead.',
  },
  'franjo-kluz': {
    report: 'Prijedor, 23 May 1942\n\nThe partisans are fighting on Kozara. Your task is to seize an NDH plane and join them.',
    intro: 'Break through the enemy to the partisan airfield.',
    missions: [
      { intro: 'Break through the enemy and join the partisans!', outro: 'You joined the partisans! Your plane gets the red star.' },
      { intro: 'Destroy the enemy and land on the airfield!', outro: 'Stukas are coming for the airfield! Sirens wail.' },
      { intro: 'Air raid! Take off before the Stukas bomb you, shoot them all down and land!' },
    ],
    fallen: 'You fell gloriously.',
    missedAirfield: 'You missed the airfield.',
    bombedOnGround: 'The bombs caught you on the ground.',
    offRunway: 'You touched down off the runway.',
    tooFast: 'You touched down too fast.',
    tooHard: 'You landed too hard.',
    softLanding: 'A soft landing.',
    hardLanding: 'A hard landing.',
    missionDone: landing => `Mission successfully completed! ${landing}`,
  },
  jablanica: {
    report: 'Jablanica, February 1943\n\nItalian troops hold the old Austrian barracks above the Neretva. The partisan guns are ready to open fire.',
    intro: 'Shell the Italian fort until its garrison surrenders.',
    victoryTitle: 'Bravo!',
    surrendered: 'The garrison has surrendered.',
    defeated: 'The garrison has been defeated.',
    crewKilled: 'Your gun crew has been killed.',
  },
  neretva: {
    report: 'Neretva, March 1943\n\nThe partisan main force is trapped on the Neretva with four thousand wounded. Your task is to cover their evacuation.',
    intro: 'Hold the enemy at all costs until the wounded are safe.',
    positionHeld: 'Position held. Our forces are crossing the Neretva.',
    chetniksNext: 'Chetniks are next',
    victory: 'You defended the position; the wounded have been saved.',
    fallen: 'You fell bravely. ',
    record: killed => `You killed ${killed} enemies. That’s a new record!`,
  },
  rajlovac: {
    report: 'Rajlovac Airfield, Sarajevo, 1943\n\nGerman planes from this airfield sow death among our comrades. Your task is to sneak in and destroy them.',
    intro: 'Destroy all enemy aircraft.',
    victory: 'All enemy planes were destroyed.',
    defeat: 'You are dead.',
  },
  drvar: {
    report: 'Drvar, 25 May 1944\n\nGerman paratroopers descend on Drvar to capture the Partisan Supreme Headquarters. Hold the churchyard until reinforcements from the 3rd Brigade of the 6th Lika Division reach you.',
    intro: '<ul><li>Hold the churchyard until the Lika brigade arrives</li><li>Shoot the paratroopers before they reach cover</li></ul>',
    machineGun: 'Take his machine gun',
    firstWave: 'First drop incoming over the town.',
    secondWave: 'Second drop near Šobića glavica. Watch the west!',
    relief: 'The Lika brigade is approaching from the west!',
    victoryTitle: 'Stigli su Ličani!',
    victory: 'The 3rd Brigade of the 6th Lika Division has reached you. You held the churchyard.',
    defeat: 'The position has fallen.',
    approaching: 'Ličani are approaching',
    holdUntilRelief: time => `Hold until relief · ${time}`,
  },
  solta: {
    report: 'Vis, May 1944\n\nPartisan boats raid the German-held islands. Your task is to land troops on Šolta.',
    intro: 'Strike at night and return safely to base.',
    stageDone: (stage, stages) => `Stage ${stage} of ${stages} complete`,
    stageStart: (stage, name) => `Stage ${stage}: ${name}`,
    victory: 'Mission accomplished. The assault on Šolta succeeded and your troops have returned safely to Vis.',
  },
  ratweek: {
    report: 'Yugoslavia, September 1944\n\nGerman troops from Greece rush north to stop the liberation of Belgrade. Your task is to bomb the railways and bridges in their way.',
    task: 'Destroy bridges, trains and factories.<br><br>Do not hit civilian houses.',
    warCrime: 'No! Destruction of civilian buildings is a war crime.',
    victory: 'You have completed the mission.',
    defeat: 'You have failed.',
  },
  'syrmian-front': {
    report: 'Syrmian Front, October 1944\n\nThe Germans dig in on the plain west of Belgrade. Your task is to destroy the enemy.',
    sides: ['Partisan tank', 'German tank'],
    destroyed: (side, score) => `${side} destroyed. ${score}`,
    roundWon: (round, side) => `Round ${round}: ${side} wins!`,
  },
  vis: {
    report: 'Adriatic Sea, 1944\n\nThe partisan squadron moves to Vis. Your task is to deliver a new Allied fighter from Italy.',
    intro: 'Reach the Island of Vis',
    sirens: 'Sirens! The enemy is attacking the base!',
    victory: 'You have successfully reached the island of Vis.',
    chooseAircraft: 'Choose your aircraft',
    pilotChooses: pilot => `Pilot ${pilot}, choose your aircraft`,
  },
  belgrade: {
    report: 'Belgrade, October 1944\n\nPartisans and the Red Army fight their way into the city. Your task is to strike the Germans from behind their lines.',
    intro: 'Kill all the occupiers!',
  },
  trieste: {
    report: 'Istria, April 1945\n\nThe Yugoslav Fourth Army races the Allies to Trieste. Your task is to lead the tanks into the city first.',
    intro: 'Break through the enemy positions, shoot down the planes and reach the end of the road.',
    defeat: 'You are dead. Mission failed.',
    victory: 'The breakthrough succeeded. You reached the end of the road.',
    chooseVehicle: 'Choose your vehicle',
    playerChooses: player => `Player ${player}, choose your vehicle`,
  },
  ostrelj: {
    // the name board on the station cabin
    stationSign: 'OŠTRELJ',
  },
  avatar: {
    lava: 'Get out of the lava, you\'re burning!',
    motivation: {
      1: 'Well, that\'s a good start!',
      10: 'Keep up the good work!',
      25: 'Nice result so far...',
      50: 'Half down, half to go!',
      75: 'You smell victory in the air...',
    },
  },
}
