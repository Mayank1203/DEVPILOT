// Part - 1

//package devPilot.backend.services.ai;
//
//import java.util.List;
//import java.util.UUID;
//
//import org.springframework.ai.chat.client.ChatClient;
//import org.springframework.ai.chat.model.ChatModel;
//import org.springframework.http.MediaType;
//import org.springframework.stereotype.Component;
//import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
//
//import devPilot.backend.dto.ChatMessageResponse;
//import devPilot.backend.dto.CitationDto;
//import devPilot.backend.entity.ChatMessage;
//import devPilot.backend.entity.MessageRole;
//import devPilot.backend.repository.ChatMessageRepository;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//
///**
// * Generation step: call OpenAI via Spring AI and stream tokens to the browser over SSE.
// */
//@Component
//@RequiredArgsConstructor
//@Slf4j
//public class ChatStreamHandler {
//
//    private final ChatModel chatModel;
//    private final ChatMessageRepository chatMessageRepository;
//    private final CitationMapper citationMapper;
//
//    public SseEmitter stream(
//            UUID sessionId,
//            ChatMessageResponse savedUserMessage,
//            List<CitationDto> citations,
//            String systemPrompt,
//            String userPrompt) {
//
//        SseEmitter emitter = new SseEmitter(RagSettings.STREAM_TIMEOUT_MS);
//        StringBuilder fullReply = new StringBuilder();
//
//        try {
//            emitter.send(SseEmitter.event()
//                    .name("user_message")
//                    .data(savedUserMessage));
//
//            ChatClient.builder(chatModel)
//                    .build()
//                    .prompt()
//                    .system(systemPrompt)
//                    .user(userPrompt)
//                    .stream()
//                    .content()
//                    .doOnNext(token -> appendToken(emitter, fullReply, token))
//                    .doOnError(err -> {
//                        log.error("Chat stream error", err);
//                        emitter.completeWithError(err);
//                    })
//                    .doOnComplete(() -> completeStream(
//                            emitter, sessionId, fullReply, citations))
//                    .subscribe();
//        } catch (Exception ex) {
//            emitter.completeWithError(ex);
//        }
//
//        return emitter;
//    }
//
//    private void appendToken(SseEmitter emitter, StringBuilder fullReply, String token) {
//        fullReply.append(token);
//        try {
//            emitter.send(SseEmitter.event()
//                    .name("token")
//                    .data(token, MediaType.APPLICATION_JSON));
//        } catch (Exception ex) {
//            throw new IllegalStateException(ex);
//        }
//    }
//
//    private void completeStream(
//            SseEmitter emitter,
//            UUID sessionId,
//            StringBuilder fullReply,
//            List<CitationDto> citations) {
//        try {
//            ChatMessage assistant = chatMessageRepository.save(ChatMessage.builder()
//                    .sessionId(sessionId)
//                    .role(MessageRole.ASSISTANT)
//                    .content(fullReply.toString())
//                    .citations(citationMapper.toJson(citations))
//                    .build());
//
//            emitter.send(SseEmitter.event()
//                    .name("assistant_message")
//                    .data(toMessageResponse(assistant)));
//            emitter.send(SseEmitter.event().name("done").data("[DONE]"));
//            emitter.complete();
//        } catch (Exception ex) {
//            emitter.completeWithError(ex);
//        }
//    }
//
//    private ChatMessageResponse toMessageResponse(ChatMessage message) {
//        return new ChatMessageResponse(
//                message.getId(),
//                message.getRole(),
//                message.getContent(),
//                citationMapper.fromJson(message.getCitations()),
//                message.getCreatedAt());
//    }
//}

//  part - 2

//package devPilot.backend.services.ai;
//
//import java.util.List;
//import java.util.UUID;
//import java.util.concurrent.atomic.AtomicBoolean;
//
//import org.springframework.ai.chat.client.ChatClient;
//import org.springframework.ai.chat.model.ChatModel;
//import org.springframework.http.MediaType;
//import org.springframework.stereotype.Component;
//import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
//
//import devPilot.backend.dto.ChatMessageResponse;
//import devPilot.backend.dto.CitationDto;
//import devPilot.backend.entity.ChatMessage;
//import devPilot.backend.entity.MessageRole;
//import devPilot.backend.repository.ChatMessageRepository;
//import lombok.RequiredArgsConstructor;
//import lombok.extern.slf4j.Slf4j;
//import reactor.core.Disposable;
//
///**
// * Generation step: call Gemini via Spring AI and stream tokens to the browser over SSE.
// */
//@Component
//@RequiredArgsConstructor
//@Slf4j
//public class ChatStreamHandler {
//
//    private final ChatModel chatModel;
//    private final ChatMessageRepository chatMessageRepository;
//    private final CitationMapper citationMapper;
//
//    public SseEmitter stream(
//            UUID sessionId,
//            ChatMessageResponse savedUserMessage,
//            List<CitationDto> citations,
//            String systemPrompt,
//            String userPrompt) {
//
//        SseEmitter emitter = new SseEmitter(RagSettings.STREAM_TIMEOUT_MS);
//        StringBuilder fullReply = new StringBuilder();
//        AtomicBoolean closed = new AtomicBoolean(false);
//
//        try {
//            emitter.send(SseEmitter.event()
//                    .name("user_message")
//                    .data(savedUserMessage));
//
//            Disposable subscription = ChatClient.builder(chatModel)
//                    .build()
//                    .prompt()
//                    .system(systemPrompt)
//                    .user(userPrompt)
//                    .stream()
//                    .content()
//                    .subscribe(
//                            token -> appendToken(emitter, fullReply, token, closed),
//                            err -> finishWithError(emitter, err, closed),
//                            () -> completeStream(emitter, sessionId, fullReply, citations, closed));
//
//            emitter.onCompletion(() -> {
//                closed.set(true);
//                subscription.dispose();
//            });
//            emitter.onTimeout(() -> {
//                closed.set(true);
//                subscription.dispose();
//                emitter.complete();
//            });
//            emitter.onError(ex -> {
//                closed.set(true);
//                subscription.dispose();
//            });
//        } catch (Exception ex) {
//            finishWithError(emitter, ex, closed);
//        }
//
//        return emitter;
//    }
//
//    private void appendToken(
//            SseEmitter emitter,
//            StringBuilder fullReply,
//            String token,
//            AtomicBoolean closed) {
//        if (closed.get() || token == null || token.isEmpty()) {
//            return;
//        }
//        fullReply.append(token);
//        try {
//            emitter.send(SseEmitter.event()
//                    .name("token")
//                    .data(token, MediaType.APPLICATION_JSON));
//        } catch (Exception ex) {
//            closed.set(true);
//            throw new IllegalStateException("Client disconnected during stream", ex);
//        }
//    }
//
//    private void completeStream(
//            SseEmitter emitter,
//            UUID sessionId,
//            StringBuilder fullReply,
//            List<CitationDto> citations,
//            AtomicBoolean closed) {
//        if (!closed.compareAndSet(false, true)) {
//            return;
//        }
//        try {
//            ChatMessage assistant = chatMessageRepository.save(ChatMessage.builder()
//                    .sessionId(sessionId)
//                    .role(MessageRole.ASSISTANT)
//                    .content(fullReply.toString())
//                    .citations(citationMapper.toJson(citations))
//                    .build());
//
//            emitter.send(SseEmitter.event()
//                    .name("assistant_message")
//                    .data(toMessageResponse(assistant)));
//            emitter.send(SseEmitter.event().name("done").data("[DONE]"));
//            emitter.complete();
//        } catch (Exception ex) {
//            log.error("Failed to complete chat stream", ex);
//            emitter.complete();
//        }
//    }
//
//    private void finishWithError(SseEmitter emitter, Throwable err, AtomicBoolean closed) {
//        log.error("Chat stream error", err);
//        if (!closed.compareAndSet(false, true)) {
//            return;
//        }
//        try {
//            emitter.send(SseEmitter.event()
//                    .name("error")
//                    .data(err.getMessage() != null ? err.getMessage() : "Chat stream failed"));
//        } catch (Exception ignored) {
//        }
//        emitter.complete();
//    }
//
//    private ChatMessageResponse toMessageResponse(ChatMessage message) {
//        return new ChatMessageResponse(
//                message.getId(),
//                message.getRole(),
//                message.getContent(),
//                citationMapper.fromJson(message.getCitations()),
//                message.getCreatedAt());
//    }
//}

// part - 3

package devPilot.backend.services.ai;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import devPilot.backend.dto.ChatMessageResponse;
import devPilot.backend.dto.CitationDto;
import devPilot.backend.entity.ChatMessage;
import devPilot.backend.entity.MessageRole;
import devPilot.backend.repository.ChatMessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import reactor.core.Disposable;

/**
 * Generation step: call Gemini via Spring AI and stream tokens to the browser over SSE.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ChatStreamHandler {

    private final ChatModel chatModel;
    private final ChatMessageRepository chatMessageRepository;
    private final CitationMapper citationMapper;

    public SseEmitter stream(
            UUID sessionId,
            ChatMessageResponse savedUserMessage,
            List<CitationDto> citations,
            String systemPrompt,
            String userPrompt) {

        SseEmitter emitter = new SseEmitter(RagSettings.STREAM_TIMEOUT_MS);
        StringBuilder fullReply = new StringBuilder();
        AtomicBoolean closed = new AtomicBoolean(false);
        AtomicReference<Disposable> subscriptionRef = new AtomicReference<>();

        emitter.onCompletion(() -> {
            closed.set(true);
            dispose(subscriptionRef);
        });
        emitter.onTimeout(() -> {
            closed.set(true);
            dispose(subscriptionRef);
            emitter.complete();
        });
        emitter.onError(ex -> {
            closed.set(true);
            dispose(subscriptionRef);
        });

        try {
            emitter.send(SseEmitter.event()
                    .name("user_message")
                    .data(savedUserMessage, MediaType.APPLICATION_JSON));

            Disposable subscription = ChatClient.builder(chatModel)
                    .build()
                    .prompt()
                    .system(systemPrompt)
                    .user(userPrompt)
                    .stream()
                    .content()
                    .subscribe(
                            token -> appendToken(emitter, fullReply, token, closed),
                            err -> handleStreamError(emitter, err, closed),
                            () -> completeStream(emitter, sessionId, fullReply, citations, closed)
                    );
            subscriptionRef.set(subscription);
        } catch (Exception ex) {
            handleStreamError(emitter, ex, closed);
        }

        return emitter;
    }

    private void appendToken(
            SseEmitter emitter,
            StringBuilder fullReply,
            String token,
            AtomicBoolean closed) {
        if (token == null || token.isEmpty() || closed.get()) {
            return;
        }
        fullReply.append(token);
        try {
            emitter.send(SseEmitter.event()
                    .name("token")
                    .data(toJsonString(token), MediaType.TEXT_PLAIN));
        } catch (Exception ex) {
            closed.set(true);
            throw new IllegalStateException("Failed to send SSE token", ex);
        }
    }

    private void completeStream(
            SseEmitter emitter,
            UUID sessionId,
            StringBuilder fullReply,
            List<CitationDto> citations,
            AtomicBoolean closed) {
        if (!closed.compareAndSet(false, true)) {
            return;
        }
        try {
            ChatMessage assistant = chatMessageRepository.save(ChatMessage.builder()
                    .sessionId(sessionId)
                    .role(MessageRole.ASSISTANT)
                    .content(fullReply.toString())
                    .citations(citationMapper.toJson(citations))
                    .build());

            emitter.send(SseEmitter.event()
                    .name("assistant_message")
                    .data(toMessageResponse(assistant), MediaType.APPLICATION_JSON));
            emitter.send(SseEmitter.event()
                    .name("done")
                    .data("[DONE]", MediaType.TEXT_PLAIN));
            emitter.complete();
        } catch (Exception ex) {
            log.error("Failed to complete chat stream", ex);
            emitter.complete();
        }
    }

    private void handleStreamError(SseEmitter emitter, Throwable err, AtomicBoolean closed) {
        log.error("Chat stream error", err);
        if (!closed.compareAndSet(false, true)) {
            return;
        }
        try {
            String message = err.getMessage() != null ? err.getMessage() : "Chat generation failed";
            emitter.send(SseEmitter.event()
                    .name("error")
                    .data(toJsonString(message), MediaType.TEXT_PLAIN));
        } catch (Exception ignored) {
            // Client already disconnected
        } finally {
            emitter.complete();
        }
    }

    private void dispose(AtomicReference<Disposable> subscriptionRef) {
        Disposable subscription = subscriptionRef.getAndSet(null);
        if (subscription != null && !subscription.isDisposed()) {
            subscription.dispose();
        }
    }

    private String toJsonString(String value) {
        StringBuilder sb = new StringBuilder(value.length() + 16);
        sb.append('"');
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\b' -> sb.append("\\b");
                case '\f' -> sb.append("\\f");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (c < 0x20) {
                        sb.append(String.format("\\u%04x", (int) c));
                    } else {
                        sb.append(c);
                    }
                }
            }
        }
        sb.append('"');
        return sb.toString();
    }

    private ChatMessageResponse toMessageResponse(ChatMessage message) {
        return new ChatMessageResponse(
                message.getId(),
                message.getRole(),
                message.getContent(),
                citationMapper.fromJson(message.getCitations()),
                message.getCreatedAt());
    }
}