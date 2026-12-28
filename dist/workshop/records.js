export const workshopRecords = {
  jacquard: {
    heading: 'The portrait that fooled a duke',
    story: 'In 1842, Charles Babbage showed two visitors a framed portrait of Joseph Marie Jacquard. The Duke of Wellington took it for an engraving. Prince Albert had seen another copy and knew the secret. Every shadow was woven in silk. The weaver, François Michel-Marie Carquillat, had captured even the tiny dovetail joints in a desk drawer. It took some 24,000 punched cards to tell the loom which threads to lift. There on Jacquard’s desk, woven into the portrait, sat the very mechanism that made it possible.',
    distinction: 'Here eight cards form a loop. Each hole lifts one lengthwise thread as the crosswise thread passes through. Try punching just one hole and count how many places it changes the cloth.',
    sources: [
      { name: 'Science History Institute · The French Connection', url: 'https://www.sciencehistory.org/stories/magazine/the-french-connection/' },
      { name: 'Library of Congress · The silk portrait in detail', url: 'https://blogs.loc.gov/picturethis/2017/11/behind-the-scenes-a-cataloger-unravels-a-surprise/' },
    ],
  },
  binary: {
    heading: 'A switch to carry the one',
    story: 'In a paper on electrical switches, Claude Shannon worked out how to build a combination lock. A few pages later, the same kind of switch was doing arithmetic. His design used two rows of switches, one for each number. A relay, a switch operated by electricity, showed each digit of the answer. What if both switches in the rightmost column were set to one? The answer relay there had to read zero while a separate relay passed a one to the next column. There it became a third input.',
    distinction: 'Shannon’s design could extend to any number of columns. Our four lamps and an extra carry lamp make the journey visible. Start with 0111 and add 0001. How far does the carry travel?',
    sources: [
      { name: 'Claude Shannon · Electric adder, figure 35 (PDF)', url: 'https://tubes.mit.edu/6S917/_static/2025/resources/shannon38.pdf#page=25' },
      { name: 'MIT · Shannon’s thesis', url: 'https://dspace.mit.edu/handle/1721.1/11173' },
    ],
  },
  baby: {
    heading: 'Fifty-two minutes to find half',
    story: 'On June 21, 1948, the Manchester Baby ran its first stored program. Tom Kilburn had written 17 instructions to find the largest factor of a number, excluding the number itself. He began small. Within days he tried 262,144. You might spot the answer by halving it. The Baby started at 262,143 and worked down, repeatedly subtracting each candidate to see if it left a remainder. It found 131,072 after 52 minutes. By then the machine had read from or written to its experimental memory some 3.5 million times.',
    distinction: 'Kilburn’s program jumped back to repeat instructions. This model runs five lines in order. Watch how a number and an instruction both occupy a single row of 32 bits in memory.',
    sources: [
      { name: 'University of Manchester · The first program', url: 'https://www.curation.cs.manchester.ac.uk/computer50/www.computer50.org/mark1/firstprog.html' },
      { name: 'University of Manchester · Building the Baby', url: 'https://curation.cs.manchester.ac.uk/computer50/www.computer50.org/mark1/new.baby.html' },
    ],
  },
  arpanet: {
    heading: 'The empty line that kept you waiting',
    story: 'An empty line looks like the fastest choice. On the ARPANET that intuition could send packets straight into a delay. Engineers watching a busy connection saw its queue repeatedly drop to zero even while the average wait stayed high. A snapshot could be wildly misleading. In May 1979, after months of trials, the team switched to a new way of choosing routes. Each switching computer timed packets on its outgoing lines, calculated averages every ten seconds and told the others whenever a delay changed significantly.',
    distinction: 'Our map instantly picks the route with the fewest stops. On the ARPANET, news of a delay had to travel between computers. A path with more stops could still be faster.',
    sources: [
      { name: 'McQuillan, Richer and Rosen · ARPANET routing, 1980 (PDF)', url: 'https://www.cs.yale.edu/homes/lans/readings/routing/mcquillan-darpa_routing-1980.pdf' },
    ],
  },
  morris: {
    heading: 'Sixteen pieces of an armchair',
    story: 'One piece of Strawberry Thief in the William Morris Gallery belongs to a set of sixteen scraps of different sizes. They once covered a single Morris & Co. armchair. Imagine trying to put them back together. Which branch belongs to which bird when the pattern keeps repeating? The tools that produced the 1883 design survive too. A London firm called Barretts cut the printing blocks, now at the Victoria and Albert Museum. It took days to bring indigo blue, alizarin red and the yellow of a plant called weld together on cotton.',
    distinction: 'These new motifs let you separate two jobs a printer had to manage at once. Follow a stem across a seam to check the repeat. Shift the last color against its outline to check registration.',
    sources: [
      { name: 'William Morris Gallery · The armchair fragments', url: 'https://wmgallery.org.uk/object/the-strawberry-thief/' },
      { name: 'V&A · William Morris textiles', url: 'https://www.vam.ac.uk/articles/willam-morris-textiles' },
    ],
  },
  icons: {
    heading: 'The numbers under the drawing',
    story: 'Susan Kare traded some of her first Macintosh artwork for an Apple II. She made the sketches on graph paper, a grid familiar from her work with mosaics and needlepoint. She learned to turn rows of squares into numbers so someone could type them into the Macintosh. The team used hexadecimal, a shorthand in which one digit can describe four black or white pixels. Andy Hertzfeld built an editor that generated those numbers beneath the drawing. Later, in MacPaint, Kare could see a magnified view and the tiny finished icon side by side.',
    distinction: 'Kare had 32 pixels across for a Macintosh icon. You have 16. Flip a square and watch the numbers change below the preview. Can you remove a whole line and still recognize the smallest image?',
    sources: [
      { name: 'Stanford · Interview with Susan Kare', url: 'https://web.stanford.edu/dept/SUL/sites/mac/primary/interviews/kare/trans.html' },
      { name: 'MoMA · Kare on her sketchbooks', url: 'https://www.moma.org/audio/playlist/344/3569' },
    ],
  },
  responsive: {
    heading: 'A smaller screen, a bigger picture',
    story: 'In 2010 Ethan Marcotte kept hearing clients ask for an iPhone website. His reply took the form of a fictional magazine. Its columns stretched with the browser window, yet the menu wrapped awkwardly and the pictures shrank to specks. Marcotte added rules that changed the arrangement at particular widths. At 400 pixels or less, three pictures across became two. Shrinking the window now made each picture bigger at the moment of the switch. On a wide enough screen, all six pictures shared one row.',
    distinction: 'Marcotte set his thresholds in pixels. In this magazine, Auto chooses how many columns fit based on the size of the type. Find the width where a column disappears. Enlarge the text and try again.',
    sources: [
      { name: 'Ethan Marcotte · Responsive Web Design, 2010', url: 'https://alistapart.com/article/responsive-web-design/' },
    ],
  },
  braun: {
    heading: 'Three speeds on one shelf',
    story: 'In June 1948, Columbia introduced a twelve-inch record that turned at 33⅓ revolutions per minute. The following year RCA Victor answered with a disc that turned at 45. Add the older 78s and a single shelf of records could require three different speeds. Braun’s SK 4 offered all three, but listeners had a second decision to make. A twist of the pickup selected one of two needles. The one marked N fit the wider grooves of old shellac records. M was for the fine grooves of vinyl.',
    distinction: 'This two-speed player uses a synthesized recording. It models how speed changes pitch and timing, leaving the sound of the SK 4’s speaker to the original. Try switching speeds during a sustained note.',
    sources: [
      { name: 'Radiomuseum · Inside the SK 4 (German PDF)', url: 'https://www.radiomuseum.org/lf/dwl/7939/fg_241_rm.pdf#page=47' },
      { name: 'Library of Congress · Recorded sound timeline (PDF)', url: 'https://www.loc.gov/static/managed-content/uploads/sites/6/2017/02/recorded_sound_timeline-2013.pdf#page=4' },
      { name: 'Audacity Manual · Change Speed', url: 'https://manual.audacityteam.org/man/change_speed.html' },
    ],
  },
};
