package com.rahgulkrishna.expensemanager;

import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;

import java.util.ArrayList;
import java.util.function.BiConsumer;

/**
 * The phone's own speech recognition. From Android 13 one session holds many phrases, where the phone's speech
 * service can do that; otherwise it hears one phrase at a time. native.js starts it again when it stops.
 * Events: sr-ready, sr-partial (text so far), sr-segment (a phrase's guesses, one on each line; still listening),
 * sr-final (the same; stopped),
 * sr-level (loudness 0 to 1), sr-error (Android's number). Main thread only.
 */
final class Speech {
    static final int NO_PERMISSION = SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS;
    /** Not Android's: this phone has no speech service at all. */
    static final int NO_SERVICE = 100;

    private final Context context;
    private final BiConsumer<String, String> emit;
    private SpeechRecognizer recognizer;
    private boolean idle, stopping;
    /** One long session; switched off for good when this phone's speech service fails with it. */
    private boolean longSession = Build.VERSION.SDK_INT >= 33;
    private long levelAt;
    /** Words this person is likely to say; from Android 13 the phone listens for them. */
    ArrayList<String> hints = new ArrayList<>();

    Speech(Context context, BiConsumer<String, String> emit) {
        this.context = context;
        this.emit = emit;
    }

    void start(String language) {
        stopping = false;
        if (recognizer != null && idle) { // the same one starts sooner than a new one, so fewer words are missed
            listen(language);
            return;
        }
        close();
        if (!SpeechRecognizer.isRecognitionAvailable(context)) {
            emit.accept("sr-error", String.valueOf(NO_SERVICE));
            return;
        }
        SpeechRecognizer r = recognizer = SpeechRecognizer.createSpeechRecognizer(context);
        r.setRecognitionListener(new RecognitionListener() {
            private void tell(String type, String text) {
                if (recognizer == r) emit.accept(type, text); // a closed one may still answer late
            }

            private void done(String type, String text) {
                if (recognizer == r) idle = true;
                tell(type, text);
            }

            /** All the phone's guesses, best first, one on each line. */
            private String guesses(Bundle results) {
                ArrayList<String> all = results == null ? null : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                StringBuilder s = new StringBuilder();
                if (all != null)
                    for (String t : all)
                        if (t != null && !t.trim().isEmpty()) s.append(s.length() == 0 ? "" : "\n").append(t.replace('\n', ' '));
                return s.toString();
            }

            private String text(Bundle results) {
                ArrayList<String> all = results == null ? null : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                return all == null || all.isEmpty() || all.get(0) == null ? "" : all.get(0);
            }

            @Override public void onReadyForSpeech(Bundle params) { tell("sr-ready", ""); }
            @Override public void onPartialResults(Bundle results) { tell("sr-partial", text(results)); }
            @Override public void onResults(Bundle results) { done("sr-final", guesses(results)); }
            @Override public void onSegmentResults(Bundle results) { tell("sr-segment", guesses(results)); }
            @Override public void onEndOfSegmentedSession() { done("sr-final", ""); }
            @Override public void onError(int error) {
                if (recognizer != r) return;
                boolean quiet = error == SpeechRecognizer.ERROR_NO_MATCH || error == SpeechRecognizer.ERROR_SPEECH_TIMEOUT;
                if (!quiet && !stopping) longSession = false;
                if (quiet) done("sr-error", String.valueOf(error));
                else tell("sr-error", String.valueOf(error));
            }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float rms) {
                long now = SystemClock.uptimeMillis();
                if (now - levelAt < 100) return;
                levelAt = now;
                tell("sr-level", String.valueOf(Math.max(0, Math.min(1, (rms + 2) / 12))));
            }
            @Override public void onBufferReceived(byte[] buffer) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int type, Bundle params) { }
        });
        listen(language);
    }

    private void listen(String language) {
        idle = false;
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5)
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, context.getPackageName())
                .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, longSession ? 15000 : 4000)
                .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, longSession ? 15000 : 4000);
        if (Build.VERSION.SDK_INT >= 33 && !hints.isEmpty())
            i.putStringArrayListExtra(RecognizerIntent.EXTRA_BIASING_STRINGS, hints);
        if (longSession)
            i.putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS);
        if (!language.isEmpty()) i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);
        recognizer.startListening(i);
    }

    /** Stop listening; what was heard so far still arrives. */
    void stop() {
        stopping = true;
        if (recognizer != null) recognizer.stopListening();
    }

    /** The app went to the background: stop at once and tell the page. */
    void pause() {
        if (recognizer == null) return;
        close();
        emit.accept("sr-cancel", "");
    }

    /** Stop at once, without an answer. */
    void close() {
        SpeechRecognizer r = recognizer;
        recognizer = null;
        idle = false;
        if (r != null) r.destroy();
    }
}
