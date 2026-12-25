package com.rahgulkrishna.expensemanager;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;

import java.util.ArrayList;
import java.util.function.BiConsumer;

/**
 * The phone's own speech recognition, one phrase at a time; native.js starts it again between phrases.
 * Events: sr-ready, sr-partial (text so far), sr-final (text), sr-error (Android's number). Main thread only.
 */
final class Speech {
    static final int NO_PERMISSION = SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS;
    /** Not Android's: this phone has no speech service at all. */
    static final int NO_SERVICE = 100;

    private final Context context;
    private final BiConsumer<String, String> emit;
    private SpeechRecognizer recognizer;

    Speech(Context context, BiConsumer<String, String> emit) {
        this.context = context;
        this.emit = emit;
    }

    void start(String language) {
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

            private String text(Bundle results) {
                ArrayList<String> all = results == null ? null : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                return all == null || all.isEmpty() || all.get(0) == null ? "" : all.get(0);
            }

            @Override public void onReadyForSpeech(Bundle params) { tell("sr-ready", ""); }
            @Override public void onPartialResults(Bundle results) { tell("sr-partial", text(results)); }
            @Override public void onResults(Bundle results) { tell("sr-final", text(results)); }
            @Override public void onError(int error) { tell("sr-error", String.valueOf(error)); }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float rms) { }
            @Override public void onBufferReceived(byte[] buffer) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int type, Bundle params) { }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, context.getPackageName());
        if (!language.isEmpty()) i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, language);
        r.startListening(i);
    }

    /** Stop listening; what was heard so far still arrives. */
    void stop() {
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
        if (r != null) r.destroy();
    }
}
