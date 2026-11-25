/**
 * Live-verified AI Dungeon GraphQL Queries & Mutations (zero Node dependencies).
 */

const USER_QUERY = `
  query UserContextGetUser {
    user {
      id
      publicId
      username
      email
      firebaseUid
      createdAt
      publishedCreationsCount
      settings
      continueAdventure {
        shortId
        title
      }
    }
  }
`;

const PUBLIC_USER_QUERY = `
  query GetPublicUser($username: String) {
    user(username: $username) {
      id
      publicId
      username
      createdAt
      publishedCreationsCount
    }
  }
`;

const SEARCH_CONTENT_QUERY = `
  query SearchMyContent($input: SearchInput!) {
    search(input: $input) {
      total
      hasMore
      items {
        id
        shortId
        title
        description
        contentType
        createdAt
        updatedAt
        editedAt
        deletedAt
        published
        unlisted
        isOwner
        usesScripts
        thirdPerson
        contentRating
        tags
        actionCount
        adventuresPlayed
        voteCount
        saveCount
        commentCount
        user {
          id
          username
        }
      }
    }
  }
`;

const GET_ADVENTURE_QUERY = `
  query GetGameplayAdventure($shortId: String) {
    adventure(shortId: $shortId) {
      id
      publicId
      shortId
      scenarioId
      scenario {
        id
        shortId
      }
      title
      description
      createdAt
      editedAt
      deletedAt
      tags
      actionCount
      gameState
      memory
      authorsNote
      instructions
      thirdPerson
      storyCardCount
      state {
        instructions
        storySummary
      }
      storyCards {
        id
        title
        type
        keys
        value
        description
        isPinned
        useForCharacterCreation
        updatedAt
      }
      actionWindow {
        id
        type
        text
      }
    }
  }
`;

const GET_ADVENTURE_SCRIPTS_QUERY = `
  query GetAdventureScripts($adventureShortId: String!) {
    adventureScripts(adventureShortId: $adventureShortId) {
      id
      shortId
      title
      enabled
      builtIn
    }
  }
`;

const GET_STORY_CARDS_QUERY = `
  query GetStoryCards($shortId: String) {
    adventure(shortId: $shortId) {
      storyCardCount
      storyCards {
        id
        title
        type
        keys
        value
        description
        isPinned
        useForCharacterCreation
        updatedAt
      }
    }
  }
`;

const GET_SCENARIO_QUERY = `
  query GetScenarioDetails($shortId: String, $viewPublished: Boolean) {
    scenario(shortId: $shortId) {
      id
      shortId
      title
      description
      published
      isPublishedSnapshot
      createdAt
      updatedAt
      deletedAt
      tags
      user {
        id
        username
      }
      state(viewPublished: $viewPublished) {
        prompt
        plotEssentials
        authorsNote
        instructions
        storySummary
        storyCards {
          id
          title
          type
          keys
          value
          description
          isPinned
          useForCharacterCreation
          updatedAt
        }
        scripts {
          onInput
          onOutput
          onModelContext
          sharedLibrary
        }
      }
    }
  }
`;

const GET_SCENARIO_SCRIPTS_QUERY = `
  query GetScenarioScripts($scenarioShortId: String!) {
    scenarioScripts(scenarioShortId: $scenarioShortId) {
      id
      shortId
      title
      enabled
      builtIn
    }
  }
`;

const CREATE_STORY_CARD_MUTATION = `
  mutation CreateStoryCard($input: CreateStoryCardInput!) {
    createStoryCard(input: $input) {
      code
      success
      message
      stateRevision
      storyCard {
        id
        title
        type
        keys
        value
        description
        isPinned
        useForCharacterCreation
        updatedAt
      }
    }
  }
`;

const UPDATE_STORY_CARD_MUTATION = `
  mutation UpdateStoryCard($input: UpdateStoryCardInput!) {
    updateStoryCard(input: $input) {
      code
      success
      message
      stateRevision
      storyCard {
        id
        title
        type
        keys
        value
        description
        isPinned
        useForCharacterCreation
        updatedAt
      }
    }
  }
`;

const DELETE_STORY_CARD_MUTATION = `
  mutation DeleteStoryCard($input: DeleteStoryCardInput!) {
    deleteStoryCard(input: $input) {
      code
      success
      message
      stateRevision
    }
  }
`;

const UPDATE_ADVENTURE_PLOT_MUTATION = `
  mutation UpdateAdventurePlot($input: AdventurePlotInput) {
    updateAdventurePlot(input: $input) {
      code
      success
      message
      adventure {
        id
        shortId
        memory
        authorsNote
        thirdPerson
      }
    }
  }
`;

const UPDATE_ADVENTURE_DETAILS_MUTATION = `
  mutation UpdateAdventureDetails($input: AdventureDetailsInput) {
    updateAdventureDetails(input: $input) {
      code
      success
      message
      adventure {
        id
        shortId
        title
        description
        tags
      }
    }
  }
`;

const UPDATE_ADVENTURE_STATE_MUTATION = `
  mutation UpdateAdventureState($input: AdventureStateInput) {
    updateAdventureState(input: $input) {
      code
      success
      message
      adventure {
        id
        shortId
        state {
          instructions
          storySummary
        }
      }
    }
  }
`;

const DELETE_ADVENTURE_MUTATION = `
  mutation DeleteAdventure($shortId: String) {
    deleteAdventure(shortId: $shortId) {
      code
      success
      message
    }
  }
`;

const RESTORE_ADVENTURE_MUTATION = `
  mutation RestoreAdventure($shortId: String) {
    restoreAdventure(shortId: $shortId) {
      code
      success
      message
    }
  }
`;

const CREATE_SCENARIO_MUTATION = `
  mutation NewMenuCreateScenario($input: ScenarioInput) {
    createScenario(input: $input) {
      success
      message
      scenario {
        id
        shortId
        title
        description
        published
        isPublishedSnapshot
        state(viewPublished: false) {
          prompt
          plotEssentials
          authorsNote
          scripts {
            onInput
            onOutput
            onModelContext
            sharedLibrary
          }
        }
      }
    }
  }
`;

const UPDATE_SCENARIO_MUTATION = `
  mutation UpdateScenario($input: ScenarioInput) {
    updateScenario(input: $input) {
      success
      message
      scenario {
        id
        shortId
        title
        description
        state(viewPublished: false) {
          prompt
          plotEssentials
          authorsNote
          instructions
        }
      }
    }
  }
`;

const UPDATE_SCENARIO_SCRIPTS_MUTATION = `
  mutation UpdateScenarioScripts($shortId: String, $gameCode: JSONObject) {
    updateScenarioScripts(shortId: $shortId, gameCode: $gameCode) {
      success
      message
      scenario {
        id
        shortId
        state(viewPublished: false) {
          scripts {
            onInput
            onOutput
            onModelContext
            sharedLibrary
          }
        }
      }
    }
  }
`;

const DELETE_SCENARIO_MUTATION = `
  mutation DeleteScenario($shortId: String) {
    deleteScenario(shortId: $shortId) {
      code
      success
      message
    }
  }
`;

const RESTORE_SCENARIO_MUTATION = `
  mutation RestoreScenario($shortId: String) {
    restoreScenario(shortId: $shortId) {
      code
      success
      message
    }
  }
`;

const PUBLISH_SCENARIO_MUTATION = `
  mutation PublishScenario($shortId: String!, $pub: ScenarioPublicationInput!) {
    publishScenario(shortId: $shortId, publication: $pub) {
      success
      message
    }
  }
`;

const PLAY_ADVENTURE_MUTATION = `
  mutation SimpleStartAddAdventure(
    $scenarioShortId: String
    $prompt: String
    $memory: String
    $authorsNote: String
    $viewPublished: Boolean
  ) {
    playAdventure(
      scenarioShortId: $scenarioShortId
      prompt: $prompt
      memory: $memory
      authorsNote: $authorsNote
      viewPublished: $viewPublished
    ) {
      success
      message
      adventure {
        id
        shortId
        title
        description
      }
    }
  }
`;

const SET_ADVENTURE_SCRIPT_ENABLED_MUTATION = `
  mutation SetAdventureScriptEnabled(
    $adventureShortId: String!
    $scriptShortId: String!
    $enabled: Boolean!
  ) {
    setAdventureScriptEnabled(
      adventureShortId: $adventureShortId
      scriptShortId: $scriptShortId
      enabled: $enabled
    ) {
      success
      message
    }
  }
`;

const ATTACH_SCENARIO_SCRIPT_MUTATION = `
  mutation AttachScenarioScript(
    $scenarioShortId: String!
    $scriptShortId: String!
  ) {
    attachScenarioScript(
      scenarioShortId: $scenarioShortId
      scriptShortId: $scriptShortId
    ) {
      code
      success
      message
    }
  }
`;

const DETACH_SCENARIO_SCRIPT_MUTATION = `
  mutation DetachScenarioScript(
    $scenarioShortId: String!
    $scriptShortId: String!
  ) {
    detachScenarioScript(
      scenarioShortId: $scenarioShortId
      scriptShortId: $scriptShortId
    ) {
      code
      success
      message
    }
  }
`;

const ACTION_REQUEST_MUTATION = `
  mutation ActionRequest($input: ActionRequestInput!) {
    actionRequest(input: $input) {
      success
      message
      errorContext
    }
  }
`;

const CHECK_ACTION_REQUEST_MUTATION = `
  mutation CheckActionRequest($input: CheckActionRequestInput!) {
    checkActionRequest(input: $input) {
      success
      message
      code
      isProcessing
      processingState
    }
  }
`;

const QUERIES = {
    USER_QUERY,
    PUBLIC_USER_QUERY,
    SEARCH_CONTENT_QUERY,
    GET_ADVENTURE_QUERY,
    GET_ADVENTURE_SCRIPTS_QUERY,
    GET_STORY_CARDS_QUERY,
    GET_SCENARIO_QUERY,
    GET_SCENARIO_SCRIPTS_QUERY,
    CREATE_STORY_CARD_MUTATION,
    UPDATE_STORY_CARD_MUTATION,
    DELETE_STORY_CARD_MUTATION,
    UPDATE_ADVENTURE_PLOT_MUTATION,
    UPDATE_ADVENTURE_DETAILS_MUTATION,
    UPDATE_ADVENTURE_STATE_MUTATION,
    DELETE_ADVENTURE_MUTATION,
    RESTORE_ADVENTURE_MUTATION,
    CREATE_SCENARIO_MUTATION,
    UPDATE_SCENARIO_MUTATION,
    UPDATE_SCENARIO_SCRIPTS_MUTATION,
    DELETE_SCENARIO_MUTATION,
    RESTORE_SCENARIO_MUTATION,
    PUBLISH_SCENARIO_MUTATION,
    PLAY_ADVENTURE_MUTATION,
    SET_ADVENTURE_SCRIPT_ENABLED_MUTATION,
    ATTACH_SCENARIO_SCRIPT_MUTATION,
    DETACH_SCENARIO_SCRIPT_MUTATION,
    ACTION_REQUEST_MUTATION,
    CHECK_ACTION_REQUEST_MUTATION
};

module.exports = {
    QUERIES,
    ...QUERIES
};
