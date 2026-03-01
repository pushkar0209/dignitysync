import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Int "mo:core/Int";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type GlossaryTerm = {
    id : Nat;
    englishTerm : Text;
    teluguScript : Text;
    teluguTranslit : Text;
    definition : Text;
    exampleEnglish : Text;
    exampleTelugu : Text;
    subject : Text;
  };

  type UsageRecord = {
    id : Nat;
    feature : Text;
    termQueried : Text;
    sessionId : Text;
    timestamp : Int;
  };

  type RegisterExample = {
    id : Nat;
    informalText : Text;
    formalText : Text;
    operation : Text;
  };

  public type UserProfile = {
    name : Text;
  };

  module UsageSummary {
    public type Result = {
      totalQueries : Nat;
      silentInquiryCount : Nat;
      glossaryCount : Nat;
      syntaxMapCount : Nat;
      topTerms : [{
        term : Text;
        count : Nat;
      }];
    };
  };

  // Comparison function for topTerms sorting
  func compareTopTermsByCountDescending(a : { term : Text; count : Nat }, b : { term : Text; count : Nat }) : Order.Order {
    Nat.compare(b.count, a.count);
  };

  let glossary = Map.empty<Nat, GlossaryTerm>();
  let usageLogs = Map.empty<Nat, UsageRecord>();
  let registerExamples = Map.empty<Nat, RegisterExample>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var nextId = 21;
  var nextSessionId = 1;

  // Initialize the user system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Initialize with 20 glossary terms
  glossary.add(
    1,
    {
      id = 1;
      englishTerm = "Capacitor";
      teluguScript = "కేపాసిటర్";
      teluguTranslit = "kēpāsiṭar";
      definition = "A device that stores electrical energy in an electric field.";
      exampleEnglish = "Capacitors are used in electronic circuits.";
      exampleTelugu = "కేపాసిటర్స్ ఎలక్ట్రానిక్ సర్క్యూట్స్‌లో ఉపయోగిస్తారు.";
      subject = "Engineering";
    },
  );

  glossary.add(
    2,
    {
      id = 2;
      englishTerm = "Osmosis";
      teluguScript = "ఓస్మోసిస్";
      teluguTranslit = "ōsmōsis";
      definition = "Movement of solvent molecules through a semipermeable membrane.";
      exampleEnglish = "Osmosis occurs in plant roots.";
      exampleTelugu = "పొదల రూట్స్‌లో ఓస్మోసిస్ జరుగుతుంది.";
      subject = "Medical";
    },
  );

  glossary.add(
    3,
    {
      id = 3;
      englishTerm = "Hypothesis";
      teluguScript = "హైపోథెసిస్";
      teluguTranslit = "haipōthesis";
      definition = "A proposed explanation based on limited evidence.";
      exampleEnglish = "Scientists test hypotheses through experiments.";
      exampleTelugu = "శాస్త్రవేత్తలు హైపోథెసిస్‌ని ప్రయోగాల ద్వారా పరీక్షిస్తారు.";
      subject = "General";
    },
  );

  glossary.add(
    4,
    {
      id = 4;
      englishTerm = "Algorithm";
      teluguScript = "ఆల్గోరిధమ్";
      teluguTranslit = "ālgōridhām";
      definition = "A step-by-step procedure for solving a problem.";
      exampleEnglish = "Computers use algorithms to process data.";
      exampleTelugu = "కంప్యూటర్లు డాటా ప్రాసెస్ చేయడంలో ఆల్గోరిధమ్‌లు ఉపయోగిస్తాయి.";
      subject = "Mathematics";
    },
  );

  glossary.add(
    5,
    {
      id = 5;
      englishTerm = "Catalyst";
      teluguScript = "కాటలిస్ట్";
      teluguTranslit = "kāṭalist";
      definition = "A substance that increases the rate of a chemical reaction.";
      exampleEnglish = "Enzymes act as catalysts in the body.";
      exampleTelugu = "ఎంజైమ్స్ శరీరంలో కాటలిస్టులుగా పనిచేస్తాయి.";
      subject = "Chemistry";
    },
  );

  glossary.add(
    6,
    {
      id = 6;
      englishTerm = "Electrode";
      teluguScript = "ఎలక్ట్రోడ్";
      teluguTranslit = "elekṭrōḍ";
      definition = "A conductor through which electricity enters or leaves a substance.";
      exampleEnglish = "Batteries have two electrodes.";
      exampleTelugu = "బ్యాటరీల్లో ఇద్దరు ఎలక్ట్రోడ్లు ఉంటాయి.";
      subject = "Physics";
    },
  );

  glossary.add(
    7,
    {
      id = 7;
      englishTerm = "Vector";
      teluguScript = "వెక్టర్";
      teluguTranslit = "vekṭar";
      definition = "A quantity with both magnitude and direction.";
      exampleEnglish = "Velocity is a vector quantity.";
      exampleTelugu = "వేగం వెక్టర్ క్వాంటిటీ.";
      subject = "Mathematics";
    },
  );

  glossary.add(
    8,
    {
      id = 8;
      englishTerm = "Metabolism";
      teluguScript = "మెటబోలిజం";
      teluguTranslit = "meṭabōlijaṃ";
      definition = "Chemical processes that occur within a living organism.";
      exampleEnglish = "Exercise increases metabolism.";
      exampleTelugu = "వయ్యత్తుతో మెటబోలిజం పెరుగుతుంది.";
      subject = "Medical";
    },
  );

  glossary.add(
    9,
    {
      id = 9;
      englishTerm = "Photosynthesis";
      teluguScript = "ఫోటోసింథసిస్";
      teluguTranslit = "phōṭōsinthasis";
      definition = "Process by which plants convert sunlight into energy.";
      exampleEnglish = "Photosynthesis produces oxygen.";
      exampleTelugu = "ఫోటోసింథసిస్ ద్వారా ఆక్సిజన్ ఉత్పత్తి అవుతుంది.";
      subject = "General";
    },
  );

  glossary.add(
    10,
    {
      id = 10;
      englishTerm = "Friction";
      teluguScript = "ఘర్షణ";
      teluguTranslit = "gharṣaṇa";
      definition = "The resistance that one surface encounters when moving over another.";
      exampleEnglish = "Friction slows down moving objects.";
      exampleTelugu = "ఘర్షణ వల్ల వస్తువులు నెమ్మదిగా పోతాయి.";
      subject = "Physics";
    },
  );

  glossary.add(
    11,
    {
      id = 11;
      englishTerm = "Voltage";
      teluguScript = "వోల్టేజ్";
      teluguTranslit = "vōlṭēj";
      definition = "The difference in electric potential between two points.";
      exampleEnglish = "High voltage can be dangerous.";
      exampleTelugu = "ఎక్కువ వోల్టేజ్ ప్రమాదకరం.";
      subject = "Engineering";
    },
  );

  glossary.add(
    12,
    {
      id = 12;
      englishTerm = "Enzyme";
      teluguScript = "ఎంజైమ్";
      teluguTranslit = "enjaim";
      definition = "A protein that speeds up chemical reactions in living organisms.";
      exampleEnglish = "Enzymes aid digestion.";
      exampleTelugu = "ఎంజైమ్‌లు జీర్ణక్రియలో సహాయపడతాయి.";
      subject = "Medical";
    },
  );

  glossary.add(
    13,
    {
      id = 13;
      englishTerm = "Derivative";
      teluguScript = "అవ్యుత్పన్నం";
      teluguTranslit = "avyutpannaṃ";
      definition = "A measure of how a function changes as its input changes.";
      exampleEnglish = "Calculus involves derivatives.";
      exampleTelugu = "క్యాల్క్యులస్‌లో అవ్యుత్పన్నం ఉపయోగిస్తారు.";
      subject = "Mathematics";
    },
  );

  glossary.add(
    14,
    {
      id = 14;
      englishTerm = "Polynomial";
      teluguScript = "బహుపదము";
      teluguTranslit = "bahupadamu";
      definition = "An expression with one or more terms.";
      exampleEnglish = "Polynomial equations are common in math.";
      exampleTelugu = "బహుపద సమీకరణాలు గణితంలో సాధారణం.";
      subject = "Mathematics";
    },
  );

  glossary.add(
    15,
    {
      id = 15;
      englishTerm = "Chromosome";
      teluguScript = "క్లోమోజోమ్";
      teluguTranslit = "klōmōjōm";
      definition = "A thread-like structure carrying genetic information.";
      exampleEnglish = "Humans have 46 chromosomes.";
      exampleTelugu = "మనుషులకు 46 క్లోమోజోమ్స్ ఉంటాయి.";
      subject = "Medical";
    },
  );

  glossary.add(
    16,
    {
      id = 16;
      englishTerm = "Momentum";
      teluguScript = "గతి";
      teluguTranslit = "gati";
      definition = "The quantity of motion an object has.";
      exampleEnglish = "Momentum is mass times velocity.";
      exampleTelugu = "గతి అనేది మాస్ మరియు వేగాన్ని గుణితం చేయడం.";
      subject = "Physics";
    },
  );

  glossary.add(
    17,
    {
      id = 17;
      englishTerm = "Acid";
      teluguScript = "ఆమ్లం";
      teluguTranslit = "āmlaṃ";
      definition = "A substance with a pH less than 7.";
      exampleEnglish = "Lemon juice is acidic.";
      exampleTelugu = "నిమ్మరసం ఆమ్లప్రకృతి.";
      subject = "Chemistry";
    },
  );

  glossary.add(
    18,
    {
      id = 18;
      englishTerm = "Base";
      teluguScript = "ఉపాసనం";
      teluguTranslit = "upāsanaṃ";
      definition = "A substance with a pH greater than 7.";
      exampleEnglish = "Soap is basic in nature.";
      exampleTelugu = "సబ్బు ఆధారప్రకృతి.";
      subject = "Chemistry";
    },
  );

  glossary.add(
    19,
    {
      id = 19;
      englishTerm = "Gravity";
      teluguScript = "గురుత్వాకర్షణ";
      teluguTranslit = "gurutvākārṣaṇa";
      definition = "The force that attracts objects towards each other.";
      exampleEnglish = "Gravity keeps us on the ground.";
      exampleTelugu = "గురుత్వాకర్షణ మానవులను భూమిపై ఉంచుతుంది.";
      subject = "Physics";
    },
  );

  glossary.add(
    20,
    {
      id = 20;
      englishTerm = "Cell";
      teluguScript = "కణం";
      teluguTranslit = "kaṇaṃ";
      definition = "The smallest unit of life.";
      exampleEnglish = "All living organisms are made up of cells.";
      exampleTelugu = "ప్రతి జీవిలో కణాలు ఉంటాయి.";
      subject = "General";
    },
  );

  // Initialize with 10 register examples
  registerExamples.add(
    1,
    {
      id = 1;
      informalText = "Can you do me a favor?";
      formalText = "Would you be able to assist me with a request?";
      operation = "Politeness Upgrade";
    },
  );

  registerExamples.add(
    2,
    {
      id = 2;
      informalText = "What's up?";
      formalText = "How are you doing today?";
      operation = "Politeness Upgrade";
    },
  );

  registerExamples.add(
    3,
    {
      id = 3;
      informalText = "Let me know.";
      formalText = "Please inform me when convenient.";
      operation = "Clarity Enhancement";
    },
  );

  registerExamples.add(
    4,
    {
      id = 4;
      informalText = "I don't get it.";
      formalText = "I am having trouble understanding.";
      operation = "Politeness Upgrade";
    },
  );

  registerExamples.add(
    5,
    {
      id = 5;
      informalText = "Can you repeat that?";
      formalText = "Would you mind repeating that, please?";
      operation = "Request Politeness";
    },
  );

  registerExamples.add(
    6,
    {
      id = 6;
      informalText = "That's not right.";
      formalText = "I believe there may be an error.";
      operation = "Politeness Upgrade";
    },
  );

  registerExamples.add(
    7,
    {
      id = 7;
      informalText = "Hurry up.";
      formalText = "Could you please expedite the process?";
      operation = "Politeness Upgrade";
    },
  );

  registerExamples.add(
    8,
    {
      id = 8;
      informalText = "Tell me the answer.";
      formalText = "Could you please provide the solution?";
      operation = "Request Politeness";
    },
  );

  registerExamples.add(
    9,
    {
      id = 9;
      informalText = "Wait a sec.";
      formalText = "Please hold on for a moment.";
      operation = "Politeness Upgrade";
    },
  );

  registerExamples.add(
    10,
    {
      id = 10;
      informalText = "That's weird.";
      formalText = "That seems unusual to me.";
      operation = "Clarity Enhancement";
    },
  );

  // USER PROFILE FUNCTIONS

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // GLOSSARY FUNCTIONS - Accessible to all users including guests (no auth check)

  public query ({ caller }) func getAllTerms() : async [GlossaryTerm] {
    glossary.values().toArray();
  };

  public query ({ caller }) func searchGlossary(searchQuery : Text) : async [GlossaryTerm] {
    let lowercaseQuery = searchQuery.toLower();

    glossary.values().toArray().filter(
      func(term) {
        term.englishTerm.toLower().contains(#text lowercaseQuery) or term.teluguTranslit.toLower().contains(#text lowercaseQuery);
      }
    );
  };

  public query ({ caller }) func getTermsBySubject(subject : Text) : async [GlossaryTerm] {
    glossary.values().toArray().filter(
      func(term) {
        Text.equal(term.subject, subject);
      }
    );
  };

  // USAGE LOGGING - Accessible to all users including guests (no auth check)

  public shared ({ caller }) func logUsage(feature : Text, termQueried : Text, sessionId : Text) : async Nat {
    let id = nextId;
    nextId += 1;

    let record : UsageRecord = {
      id;
      feature;
      termQueried;
      sessionId;
      timestamp = Time.now();
    };

    usageLogs.add(id, record);
    id;
  };

  public query ({ caller }) func getUsageSummary() : async UsageSummary.Result {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view usage summary");
    };

    let logs = usageLogs.values().toArray();
    let totalQueries = logs.size();

    var silentInquiryCount = 0;
    var glossaryCount = 0;
    var syntaxMapCount = 0;

    let termCountMap = Map.empty<Text, Nat>();

    for (log in logs.vals()) {
      switch (log.feature) {
        case ("SilentInquiry") { silentInquiryCount += 1 };
        case ("GlossaryLookup") { glossaryCount += 1 };
        case ("SyntaxMap") { syntaxMapCount += 1 };
        case (_) {};
      };

      if (log.termQueried != "") {
        let currentCount = switch (termCountMap.get(log.termQueried)) {
          case (?count) { count };
          case null { 0 };
        };
        termCountMap.add(log.termQueried, currentCount + 1);
      };
    };

    let termCountArray = termCountMap.entries().toArray().map(
      func(entry : (Text, Nat)) : { term : Text; count : Nat } {
        { term = entry.0; count = entry.1 };
      }
    );

    let sortedTerms = termCountArray.sort(compareTopTermsByCountDescending);
    let topTerms = if (sortedTerms.size() > 5) {
      sortedTerms.sliceToArray(0, 5);
    } else {
      sortedTerms;
    };

    {
      totalQueries;
      silentInquiryCount;
      glossaryCount;
      syntaxMapCount;
      topTerms;
    };
  };

  // REGISTER EXAMPLES - Requires user authentication

  public query ({ caller }) func getAllExamples() : async [RegisterExample] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can access register examples");
    };
    registerExamples.values().toArray();
  };

  // SESSION MANAGEMENT - Accessible to all users including guests (no auth check)

  public shared ({ caller }) func createSession() : async Text {
    let sessionId = "DS" # nextSessionId.toText();
    nextSessionId += 1;
    sessionId;
  };
};
