/**
 * Teaching depth for each location pack: narrative, everyday application, topics, prayer anchors.
 * Original wording. AI-drafted; pending theological review (see docs/05).
 */
export interface Depth {
  story: string[];
  application: string[];
  topics: string[];
  prayerAnchors: string[];
  prayer: string;
  category: string;
  characters: string[];
  miracles: string[];
  events: string[];
}

export const DEPTH: Record<string, Depth> = {
  capernaum: {
    story: [
      'On a Sabbath in Capernaum, Jesus stood up to teach in the synagogue, and people noticed he did not quote a chain of rabbis the way teachers usually did. He spoke as one with authority. A man with an unclean spirit cried out, and Jesus silenced the spirit and set the man free. Word spread through Galilee before the day was over.',
      'That evening the town gathered at Simon Peter’s door. Peter’s mother-in-law was already in bed with a fever; Jesus took her hand and lifted her up, and she began to serve them. Later, a crowd packed a house so tightly that four friends climbed to the roof, opened it up and lowered a paralysed man in front of Jesus. Jesus first spoke forgiveness, then healing. Elsewhere in town, a centurion, an outsider with power, asked only that Jesus speak a word, because he believed that word was enough.',
    ],
    application: [
      'Be the friend with the roof: identify one person you can bring to Jesus in prayer, and tell them you are doing it.',
      'Practise "speak the word" faith: bring a worry to God in the morning and say aloud that his word is enough for today.',
      'Let ordinary space become holy: invite God into your kitchen table, your commute, your workplace as Peter’s home became a place of healing.',
    ],
    category: 'Miracles',
    characters: ['Jesus', 'Simon Peter', 'The centurion', 'The paralysed man'],
    miracles: ['Healing of the paralysed man', 'Healing of the centurion’s servant', 'Healing of Peter’s mother-in-law', 'Freeing of the man in the synagogue'],
    events: ['Jesus’s Galilean ministry'],
    topics: ['Healing', 'Faith', 'Friendship', 'Authority of Jesus'],
    prayerAnchors: ['roof', 'centurion'],
    prayer: 'Lord Jesus, you made the fishing town of Capernaum your home, and you were found in a synagogue, at Peter’s door and in a crowded house. Meet me in my ordinary day. Where I am paralysed by fear or guilt, speak your word of forgiveness first, then your strength. Give me the faith of the centurion, who trusted that your word was enough, and the loyalty of the friends who tore open a roof to carry their companion to you. Show me who I can carry to you today, and give me the courage to bring them. Amen.',
  },
  feeding5000: {
    story: [
      'Jesus had withdrawn with his disciples to rest, but a crowd of thousands followed them around the lake on foot. Instead of sending them away, he taught and healed until the day ran late. The disciples urged him to dismiss the crowd to buy food; Jesus answered that they should find a way to feed the people themselves.',
      'All they could find was a boy’s lunch: five barley loaves and two fish. Jesus had the people sit in groups on the green grass, gave thanks, broke the bread and handed it to the disciples to distribute. Everyone ate until satisfied, and twelve baskets of fragments were gathered afterward. In John’s account the people want to make him king by force, but he withdraws, and the next day he explains that he himself is the bread of life.',
      'The Gospels remember this meal for what it teaches about God’s character: he notices hunger, he works through what people offer, and he leaves more than enough. Early Christians saw in it a preview of the communion table and of the great banquet promised at the end of the age.',
    ],
    application: [
      'Offer the small thing: name one ability, hour or resource you have been calling "too little" and put it at God’s disposal this week.',
      'Look for the hungry crowd near you, whether a neighbour short of food, a colleague short of encouragement, or a friend short of company, and share before you feel ready.',
      'Gather the fragments: practise gratitude and avoid waste, since in this story nothing given to God is lost.',
    ],
    category: 'Miracles',
    characters: ['Jesus', 'The disciples', 'The boy with the loaves'],
    miracles: ['Feeding of the 5,000'],
    events: ['Jesus’s Galilean ministry'],
    topics: ['Provision', 'Generosity', 'Compassion', 'Bread of life'],
    prayerAnchors: ['bread of life', 'break'],
    prayer: 'Father, you saw the hungry crowd on the hillside at Tabgha and had compassion. Take what little I have, my time, my strength, my gifts, as you took a boy’s five barley loaves, and bless it, and break it, and use it to feed others. Forgive me when I say, “It is not enough.” Teach me to sit down on the green grass and trust you for the next meal. Feed my own soul with Christ, the bread of life, and make me generous with every good thing you have given me. Amen.',
  },
  galilee: {
    story: [
      'Jesus walked the shoreline of this lake and called fishermen who were mending nets: "Follow me, and I will make you fish for people." Simon, Andrew, James and John left their boats and went with him. Much of his teaching happened here, sometimes from a boat pushed a little offshore so the crowd on the beach could hear.',
      'One evening he fell asleep in the stern while a violent windstorm broke over the lake. Terrified disciples woke him; he rebuked the wind and the sea, and a great calm followed. On another night he came to them walking on the water, and Peter stepped out of the boat, then sank when he looked at the waves and was caught by Jesus’s hand. After the resurrection, Jesus met seven of them at dawn on this same shore, cooked fish over a charcoal fire and asked Peter three times, "Do you love me?"',
    ],
    application: [
      'In your next storm, pray first with one sentence, "Lord, I am here and you are here", before you problem-solve.',
      'Name the "nets" you hold on to for security, and ask what following Jesus might ask you to put down.',
      'If you have failed someone or God, take Peter’s breakfast as your pattern: return, be honest, and receive restoration before you rush to restart.',
    ],
    category: 'Miracles',
    characters: ['Jesus', 'Simon Peter', 'Andrew', 'James and John'],
    miracles: ['Calming of the storm', 'Jesus walks on water', 'Miraculous catch of fish'],
    events: ['Calling of the first disciples', 'Breakfast on the shore'],
    topics: ['Fear and peace', 'Calling', 'Restoration', 'Trust'],
    prayerAnchors: ['storm', 'nets'],
    prayer: 'Lord of wind and wave, when storms rise in my life, remind me that you are in the boat even when you seem asleep. Where I am sinking like Peter, reach out your hand and catch me. Call me again, as you called Simon, Andrew, James and John, to leave my nets of fear and self-protection and follow you. Where I have failed you, meet me at the charcoal fire as you met Peter, ask me again if I love you, and send me back to feed your sheep. Speak peace to my restless heart. Amen.',
  },
  gethsemane: {
    story: [
      'After the Passover meal, Jesus crossed the Kidron Valley with his disciples to a garden on the Mount of Olives. He told them his soul was overwhelmed with sorrow to the point of death, took Peter, James and John a little further and asked them to stay awake with him. Then he went ahead alone, fell to the ground and prayed, "Father, if it is possible, let this cup pass from me; yet not as I will, but as you will."',
      'Three times he returned to find his friends asleep. The third time he said the hour had come: Judas arrived with a crowd carrying swords and clubs, and betrayed Jesus with a kiss. A disciple drew a sword; Jesus told him to put it away, healed the injured man, and allowed himself to be arrested. The disciples fled, and the road to the cross had begun.',
      'All four Gospels preserve this night in detail, including the disciples’ failures, which suggests the first Christians were not trying to polish their own image. The garden became a lasting picture of Jesus’s humanity and obedience.',
    ],
    application: [
      'Pray honestly: say what you actually fear to God in plain words, as Jesus did, before you say what you think you should pray.',
      'Stay with someone in their dark night, and resist the urge to fix; sometimes the faithful act is simply to keep watch.',
      'Practise surrender in a small decision today by finishing your prayer with "not my will, but yours" and meaning it.',
    ],
    category: 'Passion & Resurrection',
    characters: ['Jesus', 'Judas Iscariot', 'Simon Peter', 'James and John'],
    miracles: ['Healing of Malchus’s ear'],
    events: ['Arrest of Jesus', 'Prayer in Gethsemane'],
    topics: ['Prayer', 'Surrender', 'Suffering', 'Betrayal'],
    prayerAnchors: ['olive', 'not my will'],
    prayer: 'Jesus, in the garden of the olive press you knelt in the dark, overwhelmed with sorrow, and your friends could not keep watch. Thank you that you know what it is to be afraid. When my own cup seems too bitter, teach me to pray honestly as you did, then to say, “not my will, but yours.” Keep me awake when I would rather sleep or run. Make me a friend who watches with the suffering, and give me the courage to follow you even when everyone scatters. Amen.',
  },
  bethlehem: {
    story: [
      'A census decree from Caesar Augustus sent Joseph and a pregnant Mary on the roughly 150 km journey from Nazareth to Bethlehem, the town of Joseph’s ancestor David. With no guest room available, Mary gave birth and laid her firstborn in a feeding trough. The first people told were shepherds working the night shift in nearby fields, who heard angels announce good news of great joy for all people.',
      'The shepherds hurried to find the child and told everyone what they had heard. Matthew adds that wise men from the East, following a star, came to worship the child and brought gifts of gold, frankincense and myrrh, while King Herod’s alarm at a rival "king of the Jews" would soon send the family to Egypt. The humble beginning in Bethlehem and the threat of power form the shadow and light of the whole Christmas story.',
      'Luke and Matthew tell the story from different angles, one from the poor and the other from the foreigners, yet both point to a child who belongs to everyone, from the shepherds in the fields to the scholars from far away.',
    ],
    application: [
      'Make room: remove one thing from your week so that you can sit in silence with the Christmas story, even in July.',
      'Honour the overlooked: like the shepherds, notice who is rarely noticed at work, in church or in your family, and tell them they matter.',
      'Pray for Bethlehem today, a town living in real difficulty, and consider supporting a Christian or humanitarian ministry there.',
    ],
    category: 'Birth & Childhood',
    characters: ['Mary', 'Joseph', 'Jesus', 'The shepherds', 'The Magi', 'King Herod'],
    miracles: [],
    events: ['Birth of Jesus', 'Visit of the Magi'],
    topics: ['Incarnation', 'Humility', 'Christmas', 'Peace'],
    prayerAnchors: ['shepherds', 'room'],
    prayer: 'God of the humble, you came as a child in Bethlehem and the world barely noticed. Quiet my heart to receive you. Forgive me for the times I was too busy and left no room for you, as the inn had none. With the shepherds, let me hurry to find you and go home glorifying you for what I have seen. With the wise men, let me lay my best gifts at your feet. Bring your peace to Bethlehem and to every family living there today, and make me a bearer of good news for all people. Amen.',
  },
  jordan: {
    story: [
      'John the Baptist was preaching in the wilderness near the Jordan, calling Israel to repent and be baptised for forgiveness. Crowds from Jerusalem and all Judea came to confess their sins. Then Jesus came from Galilee and asked John to baptise him. John tried to prevent him, saying, "I need to be baptised by you," but Jesus insisted that it was fitting to fulfil all righteousness.',
      'As Jesus came up out of the water, the heavens opened, the Spirit of God descended like a dove and rested on him, and a voice from heaven declared him the beloved Son, with whom the Father was well pleased. Immediately afterward the Spirit led him into the desert to be tested. The same river had carried Israel into the Promised Land, and now it marks the beginning of a new exodus: from sin and death into life.',
      'All four Gospels record this moment, and each stresses that Jesus’s ministry begins with the Father’s affirmation and the Spirit’s presence, not with a programme or a miracle.',
    ],
    application: [
      'Remember your own baptism or write down the day you began following Jesus, and thank God for it this week.',
      'Speak the Father’s words of identity over someone, especially a child or a struggling friend: "You are loved."',
      'Before your next big step, wait on the Spirit: pray for guidance rather than rushing, as Jesus was led immediately from the river to the wilderness.',
    ],
    category: 'Beginnings',
    characters: ['John the Baptist', 'Jesus', 'Joshua', 'Naaman'],
    miracles: ['Naaman healed'],
    events: ['Baptism of Jesus', 'Crossing of the Jordan'],
    topics: ['Baptism', 'Identity', 'Repentance', 'Holy Spirit'],
    prayerAnchors: ['beloved', 'Spirit'],
    prayer: 'Father, thank you that at the Jordan you called Jesus your beloved Son before he had done any public work, and that in him you call me your child. Wash away what I cannot. When the world asks who I am, remind me whose I am. Send your Spirit to lead me, as you led Jesus from the river into the wilderness, and keep me faithful when I am tested. Help me to speak the same words over others, “you are loved,” and to walk out of the water into your work. Amen.',
  },
  beatitudes: {
    story: [
      'Seeing the crowds, Jesus went up on a mountain, sat down as teachers did, and his disciples came to him. He began: "Blessed are the poor in spirit, for theirs is the kingdom of heaven." One after another he pronounced blessing on those who mourn, the meek, those who hunger for righteousness, the merciful, the pure in heart, the peacemakers and the persecuted.',
      'He went on to describe a righteousness deeper than rule-keeping: anger and contempt are as serious as murder; love reaches even enemies; giving, prayer and fasting are to be done for God and not for applause. He taught the Lord’s Prayer, warned against worry, and ended with the image of two builders, one on rock and one on sand. The crowds were astonished, because he taught with authority.',
      'Christians have returned to this sermon for two thousand years as a portrait of life under God’s rule, and many see in it the clearest summary of what Jesus expected his followers to become, not merely what to believe.',
    ],
    application: [
      'Read Matthew 5 slowly once a week this month and choose one Beatitude to practise each day.',
      'Pray the Lord’s Prayer phrase by phrase, pausing on "forgive us… as we forgive", and ask whom you need to release.',
      'Be a peacemaker in one specific conflict: take the first step, such as a message, a call, or an apology.',
    ],
    category: 'Teaching',
    characters: ['Jesus', 'The disciples'],
    miracles: [],
    events: ['Sermon on the Mount'],
    topics: ['Discipleship', 'Character', 'Kingdom of God', 'Peacemaking'],
    prayerAnchors: ['poor in spirit', 'peacemaker'],
    prayer: 'Lord Jesus, you sat on the hillside above the lake and called blessed the people I would call unlucky. Make me poor in spirit, hungry for righteousness and pure in heart. Where I mourn, comfort me; where I am quick to anger, make me gentle. Make me a peacemaker in my home, my workplace and my church, and give me the courage to take the first step toward someone I have wronged. Teach me to pray as you taught, and build my life on the rock of your words, not the sand of my plans. Amen.',
  },
  jericho: {
    story: [
      'In the book of Joshua, Israel crossed the Jordan and faced the walled city of Jericho. God told them to march around it once a day for six days and seven times on the seventh, with priests blowing trumpets. At the signal the people shouted and the walls fell. Rahab, who had hidden the Israelite spies and trusted the God of Israel, was rescued with her household.',
      'Centuries later, Jesus passed through Jericho on his way to Jerusalem. A blind beggar named Bartimaeus shouted for mercy over the crowd’s attempt to quiet him, and Jesus called him over and restored his sight. Then, in the same town, he looked up into a sycamore tree and called a hated chief tax collector, Zacchaeus, by name: "I must stay at your house today." Zacchaeus welcomed him with joy, promised to repay fourfold anyone he had cheated, and Jesus declared that salvation had come to that house.',
    ],
    application: [
      'Cry out like Bartimaeus: bring your request to God without letting the "crowd" of your own doubts hush you.',
      'Come down from your tree: where are you watching Jesus from a safe distance, and what would it cost to host him?',
      'Make it right: if you have wronged someone financially or relationally, consider a concrete repayment or apology, as Zacchaeus did.',
    ],
    category: 'Encounters',
    characters: ['Joshua', 'Rahab', 'Bartimaeus', 'Zacchaeus', 'Jesus'],
    miracles: ['Healing of Bartimaeus', 'Fall of Jericho’s walls'],
    events: ['Fall of Jericho', 'Zacchaeus’s welcome'],
    topics: ['Repentance', 'Mercy', 'Courage', 'Redemption'],
    prayerAnchors: ['Bartimaeus', 'Zacchaeus'],
    prayer: 'God who brings down walls, take down whatever separates me from you and from others. Like Bartimaeus, I cry out: have mercy on me. Do not let the crowd of my doubts silence me, and open my eyes. Like Zacchaeus, I come down from the tree where I have been watching from a distance, and I welcome you into my house. Where I have cheated or hurt anyone, give me the courage to make it right. Thank you for Rahab, rescued by faith, and for calling me by name as you called him. Amen.',
  },
  jerusalem: {
    story: [
      'On the Sunday before Passover, Jesus rode a donkey down the Mount of Olives as crowds spread cloaks and branches on the road shouting "Hosanna!" As he approached the city he wept over it, grieved that Jerusalem did not recognise the things that made for peace. He taught daily in the Temple, overturned the money-changers’ tables, and told parables that provoked the religious leaders.',
      'On Thursday evening he shared the Last Supper with his disciples, taking bread and wine as signs of his body and blood. He was arrested, tried before the Sanhedrin and Pilate, and crucified outside the city on a Friday at a place called Golgotha. On the first day of the week, women found the tomb empty, and the risen Jesus appeared to his followers. Fifty days later, the Spirit came on the disciples in Jerusalem at Pentecost, and the message of the resurrection spread from there to the world.',
    ],
    application: [
      'Pray for the peace of Jerusalem and all its people (Jewish, Christian and Muslim), asking for justice and safety, and resist turning it into a slogan.',
      'Share communion or the Lord’s Supper with fresh attention this month, reflecting on what the cross cost.',
      'Live as an Easter person: pick one area of despair and ask how resurrection hope changes your next step there.',
    ],
    category: 'Passion & Resurrection',
    characters: ['Jesus', 'Pontius Pilate', 'Caiaphas', 'Mary Magdalene', 'King David'],
    miracles: ['Resurrection of Jesus'],
    events: ['Triumphal entry', 'Last Supper', 'Crucifixion', 'Resurrection', 'Pentecost'],
    topics: ['Cross and resurrection', 'Peace', 'Worship', 'Hope'],
    prayerAnchors: ['empty tomb', 'peace'],
    prayer: 'Prince of Peace, you wept over Jerusalem and rode into the city on a donkey, and then gave your life there. Thank you for the bread and the cup, for the cross, and for the empty tomb where the women found no body and heard the news of your resurrection. Bring your peace to Jerusalem and to every person who calls it holy, Jewish, Christian and Muslim. Where I am tempted to despair, let Easter hope reach me. Fill me with your Spirit as you filled the first disciples at Pentecost, and send me as a witness to peace and resurrection. Amen.',
  },
  cana: {
    story: [
      'Three days after calling his first disciples, Jesus was invited, along with his mother and his disciples, to a wedding in Cana of Galilee. In that culture a wedding feast lasted days, and running out of wine meant shame for the host family. Mary noticed and told Jesus, "They have no wine." He answered that his hour had not yet come, but Mary said to the servants, "Do whatever he tells you."',
      'Nearby stood six stone jars used for Jewish purification, each holding twenty to thirty gallons. Jesus told the servants to fill them with water and then draw some out for the master of the feast. The master tasted it and was amazed: the good wine had been saved for last. John calls this the first of Jesus’s signs, and says it revealed his glory, and his disciples believed in him.',
      'Because John uses the word “sign,” readers have always looked beyond the wine to what it points to: the arrival of the messianic banquet, and the new covenant joy Jesus brings.',
    ],
    application: [
      'Say Mary’s sentence to yourself this week: "Do whatever he tells you", and write down one thing you sense he is asking.',
      'Celebrate well: God’s first sign was at a party, so be a good guest and host and make room for joy in a heavy season.',
      'Bring the shortfall to Jesus: name a place where you have run out (money, patience, energy, love) and offer it in prayer rather than hiding it.',
    ],
    category: 'Miracles',
    characters: ['Jesus', 'Mary', 'Nathanael', 'The servants'],
    miracles: ['Water turned into wine', 'Healing of the official’s son'],
    events: ['Wedding at Cana'],
    topics: ['Marriage', 'Obedience', 'Joy', 'Abundance'],
    prayerAnchors: ['wine', 'Do whatever he tells you'],
    prayer: 'Jesus, guest at the wedding in Cana, thank you for caring about joy and about a family’s embarrassment when the wine ran out. Where my supply has run out, my patience, my money, my love, I bring it to you rather than hide it. Teach me, with Mary, to say to myself and to others, “Do whatever he tells you,” and to fill the jars to the brim even when I cannot see the outcome. Turn the water of my ordinary days into the good wine of your kingdom, and bless every marriage and every home with your presence. Amen.',
  },
};
