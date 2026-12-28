export const physicalViews={
  amphora:[.26,.21], type:[.09,1.07], thonet:[.64,.30], morris:[.24,.23],
  tiffany:[.26,.20], bauhaus:[.36,.21], plywood:[.72,.31], braun:[.38,.65],
  lota:[.38,.43], valentine:[.38,.58], walkman:[.34,.26], oxo:[.31,.51]
};

export const bodyWidths=[1,.77,1.18];
export const neckRadii=[.66,.46,.89];
export const gripWidths=[.48,.28,.39];
export const copy=['FORM','FROM','FARM'];
export const letterGaps=[.05,.23];
export const tileCounts=[30,15,45];
export const offsets=[0,12,30];

const field=(label,...choices)=>({label,choices});
const result=(metric,feedback)=>({metric,feedback});
export const physicalLabs={
  amphora:{
    task:'Keep the jar at the same height. How much room can you give the contents before the jar becomes awkward to carry?',
    controls:[field('Body','Classic','Slender','Broad'),field('Handholds','Two','One','None')],
    read:([width,handles])=>result(`${Math.round(bodyWidths[width]**2*100)}% body volume`,
      ['Two hands can share the load.','A single side grip pulls the load off center.','The carrier must cradle the clay itself.'][handles]+' '+
      ['The classic body is our reference.','Reducing every radius shrinks the enclosed section twice, in width and depth.','Even a modest gain in girth adds considerable weight when full.'][width])
  },
  type:{
    task:'Turn FORM into FROM, then FARM. Watch the reversed letters and the impression below them. What changes when you add space?',
    controls:[field('Set the word',...copy),field('Letter spacing','Close','Loose')],
    read:([word,gap])=>result(`${Math.round(100*(2.4+3*letterGaps[gap])/2.55)}% line length`,
      ['Each metal body carries one letter.','Swap two sorts and all four letters can be reused.','Replace the O in FORM with an A. The other three sorts stay in place.'][word]+' '+
      (gap?'Three wide spacers add length without adding ink.':'The close setting preserves room on the line.'))
  },
  thonet:{
    task:'Fit a café chair into a shipment of parts. Compare a continuous bent rail with a frame joined at the corners, then separate the pieces.',
    controls:[field('Back frame','Bent','Jointed'),field('Seat','Cane','Wood')],
    read:([back,seat])=>result(`${back?8:6} main pieces`,
      (back?'Two corner joints replace the bend. There are three frame pieces to align.':'One length forms both rear legs and the arched back.')+' '+
      (seat?'A solid panel closes the gaps and adds material.':'Woven cane leaves open space within the seat ring.'))
  },
  morris:{
    task:'Print a repeating garden. Strip back the color, then shift the berry print and inspect its pale edges.',
    controls:[field('Printing','Full color','Discharge','Indigo'),field('Registration','Aligned','Slight slip','Large slip')],
    read:([ink,offset])=>result(ink===2?'Unprinted ground':ink===1?'Dye removed':`${offsets[offset]} px offset`,
      ink===2?'Indigo covers the ground. Switch to full color to see where the berry print lands.':
      ink===1?'Discharge paste removes dye to draw the light shapes. Switch to full color to see whether the berries land inside their outlines.':
      ['The berries fit the pale spaces left in the indigo.','See the pale crescent where the fruit misses its outline.','The fruit misses the stems. Each error repeats across the cloth.'][offset])
  },
  tiffany:{
    task:'This simplified shade has five flower clusters. Give each one more or fewer panes, then switch off the light.',
    controls:[field('Panes per ring',...tileCounts.map(String)),field('Light','On','Off')],
    read:([count,off])=>result(`${tileCounts[count]*6} model panes`,
      ['Six courses wrap the dome.','Broader panes leave fewer seams to interrupt the glass.','More joints divide the pattern into smaller fragments.'][count]+' '+
      (off?'In reflected light the bronze and the outlines come forward.':'The lit glass makes the dark outlines especially clear.'))
  },
  bauhaus:{
    task:'How much of a lamp’s construction should be visible? Look through the stem and compare the outline of the bulb under two different shades.',
    controls:[field('Shade','Opal','Clear'),field('Stem & foot','Glass','Metal')],
    read:([clear,metal])=>result(['Diffused light','Exposed bulb'][clear],
      (clear?'You see the bright source and its fitting separately.':'An opal surface makes the glowing dome read as one volume.')+' '+
      (metal?'The solid outer tube conceals the inner support.':'The glass shaft reveals a smaller tube inside.'))
  },
  plywood:{
    task:'Shape two thin shells to meet a sitter. Compare the way a curve and a flat panel approach the supporting frame.',
    controls:[field('Shell profile','Contoured','Flat'),field('Mounts','Rubber','Rigid')],
    read:([flat,rigid])=>result(`${flat?'Flat':'Curved'} · ${rigid?'fixed':'flexible'}`,
      (flat?'A flat sheet is easier to cut but leaves the body to supply more of the curve.':'Seat and back bend in two directions. Look along their striped edges.')+' '+
      (rigid?'A hard spacer gives the joint little room to yield.':'Rubber pads let the shell give a little at its supports.'))
  },
  braun:{
    task:'Check whether a record is on the turntable without opening the lid. Could you reach the radio controls with the cover down?',
    controls:[field('Cover','Clear','Opaque','Raised'),field('Controls','On top','In front')],
    read:([lid,front])=>result(`${lid===1?'Hidden':'Visible'} platter`,
      ['A transparent lid shows the mechanism through a dust barrier.','A solid cover hides both the platter and anything beside it.','An open lid gives your hand and eye the same access.'][lid]+' '+
      (front?'The knobs are always accessible on the front.':lid===2?'The controls can be read from above.':'You still have to lift it to turn a knob.'))
  },
  lota:{
    task:'Design for filling, carrying and cleaning the same vessel. Which opening admits a hand? Look underneath to compare how it stands.',
    controls:[field('Mouth','Flared','Narrow','Wide'),field('Footprint','Small','Broad')],
    read:([neck,foot])=>result(`${Math.round(100*neckRadii[neck]/1.45)}% of belly width`,
      ['A rim projects beyond the neck, giving the fingers purchase.','A small opening leaves a deeper shoulder for the fingers but less room to clean inside.','The hand has easier access to the interior but less of a shoulder to hold.'][neck]+' '+
      (foot?'A wide bottom spreads the contact patch.':'A small base leaves space for a supporting palm.'))
  },
  valentine:{
    task:'Make a writing machine feel at home outside the office. Try packing it for the street and inspect the end that stays exposed.',
    controls:[field('Setting','Writing','Packed'),field('Shell','Poppy red','Office gray')],
    read:([packed,gray])=>result(packed?'Handle exposed':'Keys exposed',
      (packed?'The carrying shell encloses the keys and carriage. The rear of the machine closes the case.':'The writing surface slopes toward the typist. The handle sits behind the roller.')+' '+
      (gray?'Gray brings the dark keys forward.':'The bright skin makes the machine itself the focal point.'))
  },
  walkman:{
    task:'Can you spot a cassette through the door? Now decide whether to leave room for a second listener.',
    controls:[field('Door','Window','Solid'),field('Headphone sockets','Two','One')],
    read:([solid,one])=>result(one?'1 listening port':'2 listening ports',
      (solid?'The solid door protects the tape but hides whether one is loaded.':'The window gives a visual check without opening the player.')+' '+
      (one?'The plugged-in headphones occupy the only port.':'A second listener could plug in beside the first.'))
  },
  oxo:{
    task:'Adapt a kitchen tool to a hand that finds a tight grip uncomfortable. Compare the space between the fingers and the texture under the thumb.',
    controls:[field('Grip width','Wide','Slim','Medium'),field('Surface','Flexible fins','Smooth')],
    read:([width,smooth])=>result(`${Math.round(100*gripWidths[width]/gripWidths[0])}% grip width`,
      ['A broad oval reduces how tightly the fingers must curl.','The smaller grip takes less drawer space and asks the fingers to close farther.','This intermediate profile splits the difference in reach.'][width]+' '+
      (smooth?'The form alone now tells you where to hold.':'The grooves mark where a thumb can press.'))
  }
};
