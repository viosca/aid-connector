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
      followingUsernames
      followers(limit: 100, offset: 0) {
        id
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
        image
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
      image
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
        imageUrl
        imageText
        visualGenerationId
        shareUrl
        createdAt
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
      author
      version
      latestVersion
      enabled
      localEnabled
      builtIn
      error
      status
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
    scenario(shortId: $shortId, viewPublished: $viewPublished) {
      id
      shortId
      title
      description
      advancedDescription
      image
      published
      unlisted
      isScript
      scriptsEnabled
      publishedVersion
      hasUnpublishedChanges
      isPublishedSnapshot
      recentScriptLogs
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
      author
      version
      latestVersion
      enabled
      localEnabled
      builtIn
      error
      status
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
        advancedDescription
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

const ATTACH_ADVENTURE_SCRIPT_MUTATION = `
  mutation AttachAdventureScript(
    $adventureShortId: String!
    $scriptShortId: String!
  ) {
    attachAdventureScript(
      adventureShortId: $adventureShortId
      scriptShortId: $scriptShortId
    ) {
      code
      success
      message
    }
  }
`;

const DETACH_ADVENTURE_SCRIPT_MUTATION = `
  mutation DetachAdventureScript(
    $adventureShortId: String!
    $scriptShortId: String!
  ) {
    detachAdventureScript(
      adventureShortId: $adventureShortId
      scriptShortId: $scriptShortId
    ) {
      code
      success
      message
    }
  }
`;

const REORDER_ADVENTURE_SCRIPT_MUTATION = `
  mutation ReorderAdventureScript(
    $adventureShortId: String!
    $scriptShortId: String!
    $direction: Int!
  ) {
    reorderAdventureScript(
      adventureShortId: $adventureShortId
      scriptShortId: $scriptShortId
      direction: $direction
    ) {
      code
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

const SET_SCENARIO_SCRIPT_ENABLED_MUTATION = `
  mutation SetScenarioScriptEnabled(
    $scenarioShortId: String!
    $scriptShortId: String!
    $enabled: Boolean!
  ) {
    setScenarioScriptEnabled(
      scenarioShortId: $scenarioShortId
      scriptShortId: $scriptShortId
      enabled: $enabled
    ) {
      code
      success
      message
    }
  }
`;

const REORDER_SCENARIO_SCRIPT_MUTATION = `
  mutation ReorderScenarioScript(
    $scenarioShortId: String!
    $scriptShortId: String!
    $direction: Int!
  ) {
    reorderScenarioScript(
      scenarioShortId: $scenarioShortId
      scriptShortId: $scriptShortId
      direction: $direction
    ) {
      code
      success
      message
    }
  }
`;

const SCENARIO_VISIBILITY_MUTATION = `
  mutation ScenarioVisibility(
    $shortId: String!
    $visibility: String!
    $unpublish: Boolean
    $asScript: Boolean
  ) {
    scenarioVisibility(
      shortId: $shortId
      visibility: $visibility
      unpublish: $unpublish
      asScript: $asScript
    ) {
      code
      success
      message
      scenario {
        id
        shortId
        published
        unlisted
        isScript
        publishedVersion
      }
    }
  }
`;

const AI_MODERATE_SCENARIO_MUTATION = `
  mutation AiModerateScenario($input: AiModerateScenarioInput!) {
    aiModerateScenario(input: $input) {
      success
      isProcessing
      final_rating
      message
    }
  }
`;

const CONFIRM_AI_MODERATION_MUTATION = `
  mutation ConfirmAiModeration($input: ConfirmAiModerationInput!) {
    confirmAiModeration(input: $input) {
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

const CANCEL_ACTION_REQUEST_MUTATION = `
  mutation CancelActionRequest($input: CancelActionRequestInput!) {
    cancelActionRequest(input: $input) {
      code
      success
      message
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

const SAVE_SETTINGS_MUTATION = `
  mutation SaveUserSettings($settings: JSONObject!, $adventureShortId: String) {
    saveSettings(settings: $settings, adventureShortId: $adventureShortId) {
      code
      success
      message
      user {
        id
        settings
      }
    }
  }
`;

const IMAGE_LIBRARY_QUERY = `
  query ImageLibrary($ownerId: ID!, $first: Int, $after: ID) {
    imageLibrary(ownerId: $ownerId, first: $first, after: $after) {
      endCursor
      hasNextPage
      items {
        id
        url
        thumbnailUrl
        fallbackUrls
        title
        description
        createdAt
        source
        favorite
        origin {
          contentType
          shortId
          title
          url
        }
        usageType
        usageLabel
        width
        height
        bytes
        extension
        model
        collections
        field
      }
    }
  }
`;

const IMAGE_LIBRARY_FACETS_QUERY = `
  query ImageLibraryFacets($ownerId: ID!) {
    imageLibraryFacets(ownerId: $ownerId) {
      total
      partial
      origins { value label count recentRank }
      usageTypes { value label count recentRank }
      models { value label count recentRank }
      extensions { value label count recentRank }
      orientations { value label count recentRank }
      collections { value label count recentRank }
    }
  }
`;

const UPDATE_IMAGE_LIBRARY_IMAGES_MUTATION = `
  mutation UpdateImageLibraryImages(
    $ownerId: ID!
    $ids: [ID!]!
    $removed: Boolean
    $favorite: Boolean
    $addToCollection: String
    $removeFromCollection: String
    $title: String
  ) {
    updateImageLibraryImages(
      ownerId: $ownerId
      ids: $ids
      removed: $removed
      favorite: $favorite
      addToCollection: $addToCollection
      removeFromCollection: $removeFromCollection
      title: $title
    ) {
      code
      success
      message
      updatedCount
      continueAfter
    }
  }
`;

const SET_IMAGE_LIBRARY_FAVORITE_MUTATION = `
  mutation SetImageLibraryFavorite($id: ID!, $favorite: Boolean!) {
    setImageLibraryFavorite(id: $id, favorite: $favorite) {
      code
      success
      message
      image {
        id
        favorite
      }
    }
  }
`;

const SET_IMAGE_LIBRARY_REMOVED_MUTATION = `
  mutation SetImageLibraryRemoved($id: ID!, $ownerId: ID!, $removed: Boolean!) {
    setImageLibraryRemoved(id: $id, ownerId: $ownerId, removed: $removed) {
      code
      success
      message
    }
  }
`;

const DELETE_IMAGE_LIBRARY_COLLECTION_MUTATION = `
  mutation DeleteImageLibraryCollection($ownerId: ID!, $name: String!, $after: ID) {
    deleteImageLibraryCollection(ownerId: $ownerId, name: $name, after: $after) {
      code
      success
      message
      updatedCount
      continueAfter
    }
  }
`;

const UPLOAD_ALLOWANCE_QUERY = `
  query UploadAllowance($mimeType: String, $purpose: ImageUploadPurpose, $filename: String) {
    uploadAllowance(mimeType: $mimeType, purpose: $purpose, filename: $filename) {
      dailyUploadCount
      directUploadUrl
      fileId
      fileUploadCooldown
    }
  }
`;

const GET_IMAGE_MUTATION = `
  mutation GetImage($input: GetImageInput) {
    getImage(input: $input) {
      code
      success
      message
      action {
        id
        type
        text
        imageUrl
        imageText
        visualGenerationId
        shareUrl
        createdAt
      }
    }
  }
`;

const UPDATE_ADVENTURE_IMAGE_MUTATION = `
  mutation UpdateAdventureImage($shortId: String!, $image: String!, $generatedImageId: String) {
    updateAdventureImage(shortId: $shortId, image: $image, generatedImageId: $generatedImageId) {
      code
      success
      message
      rejectionCategories
      adventure {
        id
        shortId
        image
      }
    }
  }
`;

const UPDATE_ADVENTURE_UPLOAD_MUTATION = `
  mutation UpdateAdventureUpload($shortId: String!, $uploadId: String!) {
    updateAdventureUpload(shortId: $shortId, uploadId: $uploadId) {
      code
      success
      message
      rejectionCategories
      adventure {
        id
        shortId
        image
      }
    }
  }
`;

const UPDATE_SCENARIO_IMAGE_MUTATION = `
  mutation UpdateScenarioImage($shortId: String, $image: String) {
    updateScenarioImage(shortId: $shortId, image: $image) {
      code
      success
      message
      rejectionCategories
      scenario {
        id
        shortId
        image
      }
    }
  }
`;

const UPDATE_SCENARIO_UPLOAD_MUTATION = `
  mutation UpdateScenarioUpload($shortId: String, $uploadId: String) {
    updateScenarioUpload(shortId: $shortId, uploadId: $uploadId) {
      code
      success
      message
      rejectionCategories
      scenario {
        id
        shortId
        image
      }
    }
  }
`;

const ATTACH_IMAGE_LIBRARY_IMAGE_MUTATION = `
  mutation AttachImageLibraryImage($id: ID!, $contentType: String!, $shortId: String!, $framingUrl: String) {
    attachImageLibraryImage(id: $id, contentType: $contentType, shortId: $shortId, framingUrl: $framingUrl) {
      code
      success
      message
      imageUrl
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
    SCENARIO_VISIBILITY_MUTATION,
    AI_MODERATE_SCENARIO_MUTATION,
    CONFIRM_AI_MODERATION_MUTATION,
    PLAY_ADVENTURE_MUTATION,
    SET_ADVENTURE_SCRIPT_ENABLED_MUTATION,
    ATTACH_ADVENTURE_SCRIPT_MUTATION,
    DETACH_ADVENTURE_SCRIPT_MUTATION,
    REORDER_ADVENTURE_SCRIPT_MUTATION,
    ATTACH_SCENARIO_SCRIPT_MUTATION,
    DETACH_SCENARIO_SCRIPT_MUTATION,
    SET_SCENARIO_SCRIPT_ENABLED_MUTATION,
    REORDER_SCENARIO_SCRIPT_MUTATION,
    ACTION_REQUEST_MUTATION,
    CANCEL_ACTION_REQUEST_MUTATION,
    CHECK_ACTION_REQUEST_MUTATION,
    SAVE_SETTINGS_MUTATION,
    IMAGE_LIBRARY_QUERY,
    IMAGE_LIBRARY_FACETS_QUERY,
    UPDATE_IMAGE_LIBRARY_IMAGES_MUTATION,
    SET_IMAGE_LIBRARY_FAVORITE_MUTATION,
    SET_IMAGE_LIBRARY_REMOVED_MUTATION,
    DELETE_IMAGE_LIBRARY_COLLECTION_MUTATION,
    UPLOAD_ALLOWANCE_QUERY,
    GET_IMAGE_MUTATION,
    UPDATE_ADVENTURE_IMAGE_MUTATION,
    UPDATE_ADVENTURE_UPLOAD_MUTATION,
    UPDATE_SCENARIO_IMAGE_MUTATION,
    UPDATE_SCENARIO_UPLOAD_MUTATION,
    ATTACH_IMAGE_LIBRARY_IMAGE_MUTATION
};

module.exports = {
    QUERIES,
    ...QUERIES
};
