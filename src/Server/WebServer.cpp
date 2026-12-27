#include "WebServer.h"
using namespace crow;

WebServer::WebServer(Assistant &assistant, ApplicationLauncher &launcher, CommandRouter &router)
    : assistant(assistant), launcher(launcher), router(router)
{
}

void WebServer::start()
{
    auto &cors = app.get_middleware<crow::CORSHandler>();
    cors.global()
        .origin("http://127.0.0.1:5500")
        .methods(crow::HTTPMethod::Post, crow::HTTPMethod::Get, crow::HTTPMethod::Options)
        .headers("Content-Type");

    CROW_ROUTE(app, "/chat")
        .methods(crow::HTTPMethod::Post)([this](const crow::request &req)
                                         {
        auto data = crow::json::load(req.body); 
        
        if(!data||!data.has("message")||data["message"].t()!=crow::json::type::String){
            return crow::response(400, "Invalid request");
        }

        std::string message = data["message"].s();

        std::string answer;
        {
            std::lock_guard<std::mutex> lock(assistantMutex);
            Command command = router.ParseCommand(message);
            if (command.type != CommandType::Unknown) {
                if (router.ExecuteCommand(command)) {
                    answer = "Command accepted: " + message;
                }
                else{
                    answer= "Failed to execute command: "+ message;
                }
            } else {
                answer = assistant.GenerateReply(message);
            }
        }

        crow::json::wvalue response;
        response["answer"] = answer;
        return crow::response(200, response.dump()); });

    app.bindaddr("127.0.0.1").port(8080).multithreaded().run();
}
