// Made by ui/react.mjs from parts/comments.html. Do not edit.
import { useState } from 'react';
import { Comments, CommentsActs, CommentsAnswer, CommentsAnswers, CommentsBy, CommentsCancel, CommentsChange, CommentsComment, CommentsEdited, CommentsEntry, CommentsFailed, CommentsField, CommentsFoot, CommentsForm, CommentsHead, CommentsLabel, CommentsList, CommentsNew, CommentsNone, CommentsOnly, CommentsRemove, CommentsSaid, CommentsSend, CommentsStart, CommentsTitle, CommentsWhen, CommentsWords, CommentsWrite } from './lib/react/comments.js';
import { Person, PersonFace, PersonLetters, PersonMore, PersonName, PersonText } from './lib/react/person.js';

export function Example() {
  const [value, setValue] = useState('');
  return (
    <Comments aria-label="Comments on order 1042" data-gone="These words were taken away">
      <CommentsTitle>Comments</CommentsTitle>
      <CommentsNone hidden>Nobody has said anything yet</CommentsNone>
      <CommentsList role="list">
        <CommentsEntry>
          <CommentsComment data-value="c1">
            <CommentsHead>
              <CommentsBy>
                <Person>
                  <PersonFace aria-hidden="true">
                    <PersonLetters>MB</PersonLetters>
                  </PersonFace>
                  <PersonText>
                    <PersonName>Mill Bakery</PersonName>
                    <PersonMore>Customer</PersonMore>
                  </PersonText>
                </Person>
              </CommentsBy>
              <CommentsWhen>
                <time dateTime="2026-12-24T10:12">24 December, 10:12</time>
                <CommentsEdited hidden>changed</CommentsEdited>
              </CommentsWhen>
            </CommentsHead>
            <CommentsWords>Can the rye come before six? The oven is full from seven on.</CommentsWords>
            <CommentsActs>
              <CommentsAnswer data-part="button">Answer</CommentsAnswer>
            </CommentsActs>
          </CommentsComment>
          <CommentsAnswers role="list" aria-label="Answers">
            <CommentsEntry>
              <CommentsComment data-value="c2">
                <CommentsHead>
                  <CommentsBy aria-level={4}>
                    <Person>
                      <PersonFace aria-hidden="true">
                        <PersonLetters>P</PersonLetters>
                      </PersonFace>
                      <PersonText>
                        <PersonName>Pedro</PersonName>
                        <PersonMore>The shop</PersonMore>
                      </PersonText>
                    </Person>
                  </CommentsBy>
                  <CommentsWhen>
                    <time dateTime="2026-12-24T10:40">24 December, 10:40</time>
                    <CommentsEdited>changed</CommentsEdited>
                  </CommentsWhen>
                </CommentsHead>
                <CommentsWords>Yes. It leaves here at five.</CommentsWords>
                <CommentsActs>
                  <CommentsAnswer data-part="button">Answer</CommentsAnswer>
                  <CommentsChange data-part="button">Change</CommentsChange>
                  <CommentsRemove data-part="button">Take away</CommentsRemove>
                </CommentsActs>
                <CommentsSaid role="status">
                  <CommentsStart hidden>It goes away</CommentsStart>
                  <CommentsFailed hidden>It is still here: that did not work</CommentsFailed>
                </CommentsSaid>
              </CommentsComment>
            </CommentsEntry>
          </CommentsAnswers>
        </CommentsEntry>
        <CommentsEntry>
          <CommentsComment data-value="c3">
            <CommentsHead>
              <CommentsBy>
                <Person>
                  <PersonFace aria-hidden="true">
                    <PersonLetters>NS</PersonLetters>
                  </PersonFace>
                  <PersonText>
                    <PersonName>Night Shift</PersonName>
                    <PersonMore>The shop</PersonMore>
                  </PersonText>
                </Person>
              </CommentsBy>
              <CommentsWhen>
                <time dateTime="2026-12-24T21:05">24 December, 21:05</time>
                <CommentsEdited hidden>changed</CommentsEdited>
              </CommentsWhen>
            </CommentsHead>
            <CommentsOnly>Only the shop sees this</CommentsOnly>
            <CommentsWords>The back door is the one that opens at that hour.</CommentsWords>
            <CommentsActs>
              <CommentsAnswer data-part="button">Answer</CommentsAnswer>
            </CommentsActs>
          </CommentsComment>
          <CommentsAnswers role="list" aria-label="Answers" hidden />
        </CommentsEntry>
      </CommentsList>
      <CommentsWrite>
        <CommentsLabel>Say something</CommentsLabel>
        <CommentsField rows={3} value={value} onInput={e => setValue(e.currentTarget.value)} />
        <CommentsFoot>
          <CommentsSend data-part="button" data-kind="main">Add comment</CommentsSend>
        </CommentsFoot>
        <CommentsSaid role="status">
          <CommentsStart hidden>On its way</CommentsStart>
          <CommentsFailed hidden>It did not go out. Your words are still here</CommentsFailed>
        </CommentsSaid>
      </CommentsWrite>
      <CommentsNew>
        <CommentsEntry>
          <CommentsComment>
            <CommentsHead>
              <CommentsBy>
                <Person>
                  <PersonFace aria-hidden="true">
                    <PersonLetters>P</PersonLetters>
                  </PersonFace>
                  <PersonText>
                    <PersonName>Pedro</PersonName>
                    <PersonMore>The shop</PersonMore>
                  </PersonText>
                </Person>
              </CommentsBy>
              <CommentsWhen>
                <time>Just now</time>
                <CommentsEdited hidden>changed</CommentsEdited>
              </CommentsWhen>
            </CommentsHead>
            <CommentsWords />
            <CommentsActs>
              <CommentsAnswer data-part="button">Answer</CommentsAnswer>
              <CommentsChange data-part="button">Change</CommentsChange>
              <CommentsRemove data-part="button">Take away</CommentsRemove>
            </CommentsActs>
            <CommentsSaid role="status">
              <CommentsStart hidden>It goes away</CommentsStart>
              <CommentsFailed hidden>It is still here: that did not work</CommentsFailed>
            </CommentsSaid>
          </CommentsComment>
          <CommentsAnswers role="list" aria-label="Answers" hidden />
        </CommentsEntry>
      </CommentsNew>
      <CommentsForm>
        <CommentsWrite>
          <CommentsLabel data-answer={"Answer to {name}"} data-change="Your words" />
          <CommentsField rows={3} />
          <CommentsFoot>
            <CommentsSend data-part="button" data-kind="main" data-answer="Answer" data-change="Save" />
            <CommentsCancel data-part="button">Cancel</CommentsCancel>
          </CommentsFoot>
          <CommentsSaid role="status">
            <CommentsStart hidden>On its way</CommentsStart>
            <CommentsFailed hidden>It did not go out. Your words are still here</CommentsFailed>
          </CommentsSaid>
        </CommentsWrite>
      </CommentsForm>
    </Comments>
  );
}
